(() => {
  const csrfStorageKey = "portfolio-admin-csrf";

  async function request(action, method = "GET", body = undefined) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (["admin-portfolio", "admin-logout", "admin-comment"].includes(action) && method !== "GET") {
      const csrfToken = sessionStorage.getItem(csrfStorageKey);
      if (csrfToken) headers["X-CSRF-Token"] = csrfToken;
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

  async function loadComments(includeAll = false) {
    const result = await request(includeAll ? "admin-comments" : "comments");
    if (!Array.isArray(result.comments)) throw new Error("Backend mengembalikan daftar komentar yang tidak valid.");
    return result.comments;
  }

  async function submitComment(name, message) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (Array.from(cleanName).length < 1 || Array.from(cleanName).length > 60) {
      throw new Error("Nama panggilan harus berisi 1–60 karakter.");
    }
    if (Array.from(cleanMessage).length < 1 || Array.from(cleanMessage).length > 2000) {
      throw new Error("Komentar harus berisi 1–2000 karakter.");
    }
    await request("comments", "POST", { name: cleanName, message: cleanMessage });
  }

  async function updateCommentStatus(id, status) {
    if (!Number.isSafeInteger(id) || id < 1 ||
        !["pending", "approved", "rejected"].includes(status)) {
      throw new Error("Permintaan moderasi komentar tidak valid.");
    }
    await request("admin-comment", "PATCH", { id, status });
  }

  async function deleteComment(id) {
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("ID komentar tidak valid.");
    await request("admin-comment", "DELETE", { id });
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
    loadComments,
    submitComment,
    updateCommentStatus,
    deleteComment,
    signOut
  };
})();
