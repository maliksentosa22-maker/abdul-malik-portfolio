(() => {
  const csrfStorageKey = "portfolio-admin-csrf";
  let publicCsrfToken = "";
  let publicCommentCount = 0;

  async function request(action, method = "GET", body = undefined) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (["admin-portfolio", "admin-logout", "admin-comment", "admin-reply", "admin-notification", "admin-account"].includes(action) && method !== "GET") {
      const csrfToken = sessionStorage.getItem(csrfStorageKey);
      if (csrfToken) headers["X-CSRF-Token"] = csrfToken;
    }
    if (action === "comments" && method === "POST" && publicCsrfToken) {
      headers["X-Public-CSRF-Token"] = publicCsrfToken;
    }

    const response = await fetch(`api/index.php?action=${encodeURIComponent(action)}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const responseText = await response.text();
    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch (error) {
      throw new Error("Backend PHP tidak mengirim JSON. Jalankan situs melalui XAMPP/Apache, bukan file statis.");
    }
    if (!response.ok) {
      const failure = new Error(result.error || `Permintaan gagal (${response.status}).`);
      failure.status = response.status;
      throw failure;
    }
    return result;
  }

  async function loadPublicContent() {
    const result = await request("portfolio");
    if (!result.content || typeof result.content !== "object") {
      throw new Error("Data portofolio dari database tidak valid.");
    }
    return result.content;
  }

  async function checkAdminSession() {
    const result = await request("admin-session");
    if (!result.csrfToken) throw new Error("Backend tidak mengembalikan token keamanan admin.");
    sessionStorage.setItem(csrfStorageKey, result.csrfToken);
    return result;
  }

  async function signIn(email, password) {
    sessionStorage.removeItem(csrfStorageKey);
    const result = await request("login", "POST", { email, password });
    if (!result.csrfToken) throw new Error("Login berhasil, tetapi token keamanan tidak tersedia.");
    sessionStorage.setItem(csrfStorageKey, result.csrfToken);
    return result;
  }

  async function loadAdminContent() {
    const result = await request("admin-portfolio");
    return result.content;
  }

  async function savePortfolioContent(content) {
    await request("admin-portfolio", "PUT", { content });
  }

  async function updateAdminAccount(email, currentPassword, newPassword) {
    const result = await request("admin-account", "PUT", { email, currentPassword, newPassword });
    if (!result.csrfToken) throw new Error("Perubahan tersimpan, tetapi token keamanan baru tidak tersedia.");
    sessionStorage.setItem(csrfStorageKey, result.csrfToken);
    return result;
  }

  async function loadComments(includeAll = false) {
    const result = await request(includeAll ? "admin-comments" : "comments");
    if (!Array.isArray(result.comments)) throw new Error("Backend mengembalikan daftar komentar yang tidak valid.");
    if (!includeAll) {
      if (!result.csrfToken) throw new Error("Token keamanan komentar tidak tersedia.");
      publicCsrfToken = result.csrfToken;
      publicCommentCount = Number.isSafeInteger(result.count) ? result.count : result.comments.length;
    }
    return includeAll ? result : result.comments;
  }

  async function submitComment(name, email, message, website) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    if (Array.from(cleanName).length < 1 || Array.from(cleanName).length > 60) {
      throw new Error("Nama panggilan harus berisi 1–60 karakter.");
    }
    if (Array.from(cleanMessage).length < 1 || Array.from(cleanMessage).length > 2000) {
      throw new Error("Komentar harus berisi 1–2000 karakter.");
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Alamat email tidak valid.");
    }
    if (!publicCsrfToken) await loadComments();
    return request("comments", "POST", { name: cleanName, email: cleanEmail, message: cleanMessage, website });
  }

  async function updateCommentStatus(id, status) {
    if (!Number.isSafeInteger(id) || id < 1 ||
        !["pending", "approved", "rejected", "spam"].includes(status)) {
      throw new Error("Permintaan moderasi komentar tidak valid.");
    }
    await request("admin-comment", "PATCH", { id, status });
  }

  async function deleteComment(id) {
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("ID komentar tidak valid.");
    await request("admin-comment", "DELETE", { id });
  }

  async function saveCommentReply(id, message) {
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("ID komentar tidak valid.");
    await request("admin-reply", "POST", { id, message });
  }

  async function deleteCommentReply(id) {
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("ID komentar tidak valid.");
    await request("admin-reply", "DELETE", { id });
  }

  async function uploadImage(file) {
    if (!(file instanceof File) || file.size < 1 || file.size > 5 * 1024 * 1024) {
      throw new Error("Pilih gambar berukuran maksimal 5 MB.");
    }
    const csrfToken = sessionStorage.getItem(csrfStorageKey);
    if (!csrfToken) throw new Error("Sesi keamanan admin tidak tersedia. Silakan masuk kembali.");
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch("api/index.php?action=admin-image-upload", {
      method: "POST",
      headers: { Accept: "application/json", "X-CSRF-Token": csrfToken },
      credentials: "same-origin",
      body: formData
    });
    const responseText = await response.text();
    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch (error) {
      throw new Error("Server tidak mengembalikan respons upload yang valid.");
    }
    if (!response.ok) throw new Error(result.error || `Upload gagal (${response.status}).`);
    if (typeof result.path !== "string") throw new Error("Server tidak mengembalikan lokasi gambar.");
    return result.path;
  }

  async function markNotificationRead(id) {
    await request("admin-notification", "PATCH", id === "all" ? { all: true } : { id });
  }

  async function signOut() {
    try {
      await request("admin-logout", "POST", {});
    } finally {
      sessionStorage.removeItem(csrfStorageKey);
    }
  }

  window.portfolioStore = {
    loadPublicContent,
    checkAdminSession,
    signIn,
    loadAdminContent,
    savePortfolioContent,
    updateAdminAccount,
    loadComments,
    submitComment,
    saveCommentReply,
    deleteCommentReply,
    uploadImage,
    markNotificationRead,
    getPublicCommentCount: () => publicCommentCount,
    updateCommentStatus,
    deleteComment,
    signOut
  };
})();
