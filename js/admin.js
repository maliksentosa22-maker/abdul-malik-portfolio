document.addEventListener("DOMContentLoaded", () => {
  const store = window.portfolioStore;
  const loginForm = document.getElementById("loginForm");
  const editorPanel = document.getElementById("editorPanel");
  const commentsPanel = document.getElementById("commentsPanel");
  const setupNotice = document.getElementById("setupNotice");
  const statusMessage = document.getElementById("statusMessage");
  const commentStatus = document.getElementById("commentStatus");
  const adminCommentList = document.getElementById("adminCommentList");
  const commentFilter = document.getElementById("commentFilter");
  const contentEditor = document.getElementById("contentEditor");
  const saveButton = document.getElementById("saveButton");
  let hasDatabaseContent = false;

  const showStatus = (message, type) => {
    statusMessage.textContent = message;
    statusMessage.className = `notice notice-${type}`;
    statusMessage.hidden = false;
  };

  const setBusy = busy => {
    saveButton.disabled = busy;
    document.getElementById("reloadButton").disabled = busy;
  };

  async function loadContent() {
    setBusy(true);
    try {
      const result = await store.loadAdminContent(window.PORTFOLIO_DATA);
      contentEditor.value = JSON.stringify(result.content, null, 2);
      hasDatabaseContent = result.exists;
      showStatus(
        result.exists
          ? "Konten berhasil dimuat dari database."
          : "Database belum berisi konten. Data awal bawaan akan dipublikasikan saat Anda menyimpan.",
        "success"
      );
    } catch (error) {
      showStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  function setCommentStatus(message, type = "info") {
    commentStatus.textContent = message;
    commentStatus.className = `notice notice-${type}`;
  }

  function makeModerationButton(comment, label, status) {
    const button = document.createElement("button");
    button.className = "button button-secondary";
    button.type = "button";
    button.textContent = label;
    button.dataset.commentId = String(comment.id);
    button.dataset.commentStatus = status;
    return button;
  }

  function renderAdminComment(comment) {
    const card = document.createElement("article");
    card.className = "admin-comment-card";

    const heading = document.createElement("div");
    heading.className = "admin-comment-heading";
    const name = document.createElement("h3");
    name.textContent = comment.name;
    const status = document.createElement("span");
    status.className = `comment-badge comment-badge-${comment.status}`;
    status.textContent = {
      pending: "Menunggu",
      approved: "Disetujui",
      rejected: "Ditolak"
    }[comment.status] || "Tidak diketahui";
    heading.append(name, status);

    const time = document.createElement("time");
    const date = new Date(comment.created_at);
    time.dateTime = comment.created_at;
    time.textContent = Number.isNaN(date.getTime())
      ? comment.created_at
      : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

    const message = document.createElement("p");
    message.className = "admin-comment-message";
    message.textContent = comment.message;
    const actions = document.createElement("div");
    actions.className = "admin-comment-actions";
    if (comment.status !== "approved") {
      actions.append(makeModerationButton(comment, "Setujui", "approved"));
    }
    if (comment.status !== "rejected") {
      actions.append(makeModerationButton(comment, "Tolak", "rejected"));
    }
    const deleteButton = document.createElement("button");
    deleteButton.className = "button button-danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Hapus";
    deleteButton.dataset.commentId = String(comment.id);
    deleteButton.dataset.commentDelete = "true";
    actions.append(deleteButton);

    card.append(heading, time, message, actions);
    return card;
  }

  async function loadComments() {
    setCommentStatus("Memuat komentar...");
    adminCommentList.replaceChildren();
    try {
      const comments = await store.loadComments(true);
      const selectedStatus = commentFilter.value;
      const visibleComments = selectedStatus === "all"
        ? comments
        : comments.filter(comment => comment.status === selectedStatus);
      if (!visibleComments.length) {
        const empty = document.createElement("p");
        empty.className = "comment-empty";
        empty.textContent = "Tidak ada komentar pada kategori ini.";
        adminCommentList.append(empty);
      } else {
        visibleComments.forEach(comment => adminCommentList.append(renderAdminComment(comment)));
      }
      setCommentStatus(`${visibleComments.length} komentar ditampilkan.`);
      return true;
    } catch (error) {
      setCommentStatus(error.message, "error");
      return false;
    }
  }

  async function showEditor() {
    loginForm.hidden = true;
    editorPanel.hidden = false;
    commentsPanel.hidden = false;
    await Promise.all([loadContent(), loadComments()]);
  }

  if (!store.isConfigured()) {
    setupNotice.hidden = false;
    loginForm.querySelector("button").disabled = true;
    showStatus("Tambahkan URL proyek dan anon key Supabase di js/supabase-config.js.", "error");
  } else if (store.hasSession()) {
    showEditor();
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      await store.signIn(loginForm.email.value.trim(), loginForm.password.value);
      loginForm.reset();
      await showEditor();
    } catch (error) {
      showStatus(error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("reloadButton").addEventListener("click", loadContent);
  document.getElementById("reloadCommentsButton").addEventListener("click", loadComments);
  commentFilter.addEventListener("change", loadComments);
  adminCommentList.addEventListener("click", async event => {
    const button = event.target.closest("[data-comment-id]");
    if (!button) return;
    const deleting = button.dataset.commentDelete === "true";
    if (deleting && !window.confirm("Hapus komentar ini secara permanen?")) return;
    button.disabled = true;
    try {
      if (deleting) {
        await store.deleteComment(Number(button.dataset.commentId));
      } else {
        await store.updateCommentStatus(Number(button.dataset.commentId), button.dataset.commentStatus);
      }
      if (await loadComments()) {
        setCommentStatus(
          deleting ? "Komentar berhasil dihapus." : "Status komentar berhasil diperbarui.",
          "success"
        );
      } else {
        setCommentStatus("Perubahan tersimpan, tetapi daftar gagal dimuat ulang.", "error");
      }
    } catch (error) {
      setCommentStatus(error.message, "error");
      button.disabled = false;
    }
  });

  saveButton.addEventListener("click", async () => {
    setBusy(true);
    try {
      const content = JSON.parse(contentEditor.value);
      await store.savePortfolioContent(content, hasDatabaseContent);
      hasDatabaseContent = true;
      showStatus("Perubahan berhasil disimpan dan sudah dipublikasikan.", "success");
    } catch (error) {
      showStatus(error instanceof SyntaxError
        ? "JSON tidak valid. Periksa koma, tanda kutip, dan kurung."
        : error.message, "error");
    } finally {
      setBusy(false);
    }
  });

  document.getElementById("signOutButton").addEventListener("click", async () => {
    try {
      await store.signOut();
      editorPanel.hidden = true;
      commentsPanel.hidden = true;
      loginForm.hidden = false;
      showStatus("Anda sudah keluar dari panel admin.", "success");
    } catch (error) {
      showStatus(`Sesi lokal sudah dihapus, tetapi Supabase gagal mengonfirmasi logout. ${error.message}`, "error");
      editorPanel.hidden = true;
      commentsPanel.hidden = true;
      loginForm.hidden = false;
    }
  });
});
