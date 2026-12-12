document.addEventListener("DOMContentLoaded", () => {
  const store = window.portfolioStore;
  const loginForm = document.getElementById("loginForm");
  const editorPanel = document.getElementById("editorPanel");
  const setupNotice = document.getElementById("setupNotice");
  const statusMessage = document.getElementById("statusMessage");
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

  async function showEditor() {
    loginForm.hidden = true;
    editorPanel.hidden = false;
    await loadContent();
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
      loginForm.hidden = false;
      showStatus("Anda sudah keluar dari panel admin.", "success");
    } catch (error) {
      showStatus(`Sesi lokal sudah dihapus, tetapi Supabase gagal mengonfirmasi logout. ${error.message}`, "error");
      editorPanel.hidden = true;
      loginForm.hidden = false;
    }
  });
});
