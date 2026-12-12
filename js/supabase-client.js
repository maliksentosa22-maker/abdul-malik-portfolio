(() => {
  const config = window.SUPABASE_CONFIG || {};
  const projectURL = typeof config.url === "string" ? config.url.replace(/\/+$/, "") : "";
  const anonKey = typeof config.anonKey === "string" ? config.anonKey.trim() : "";
  const sessionKey = "portfolio-admin-session";
  const configured = Boolean(projectURL && anonKey);

  function getSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
      return session && session.access_token && session.refresh_token ? session : null;
    } catch (error) {
      sessionStorage.removeItem(sessionKey);
      return null;
    }
  }

  function setSession(session) {
    if (!session || !session.access_token || !session.refresh_token) {
      throw new Error("Supabase tidak mengembalikan sesi login yang valid.");
    }
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
  }

  function clearSession() {
    sessionStorage.removeItem(sessionKey);
  }

  function ensureConfigured() {
    if (!configured) {
      throw new Error("Supabase belum dikonfigurasi. Isi URL proyek dan anon key di js/supabase-config.js.");
    }
  }

  async function readResponse(response) {
    const body = await response.text();
    let result = null;
    if (body) {
      try {
        result = JSON.parse(body);
      } catch (error) {
        result = body;
      }
    }
    if (!response.ok) {
      const detail = result && typeof result === "object"
        ? result.message || result.msg || result.error_description || result.error
        : result;
      throw new Error(`Supabase (${response.status}): ${detail || "Permintaan gagal."}`);
    }
    return result;
  }

  async function refreshSession() {
    const session = getSession();
    if (!session) throw new Error("Sesi admin berakhir. Silakan masuk kembali.");

    const response = await fetch(`${projectURL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    const refreshed = await readResponse(response);
    setSession(refreshed);
    return refreshed;
  }

  async function request(path, options = {}, canRefresh = true) {
    ensureConfigured();
    const authenticated = Boolean(options.authenticated);
    let session = authenticated ? getSession() : null;
    if (authenticated && !session) {
      throw new Error("Silakan masuk terlebih dahulu.");
    }

    const headers = { apikey: anonKey };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (options.prefer) headers.Prefer = options.prefer;
    if (authenticated) headers.Authorization = `Bearer ${session.access_token}`;

    const response = await fetch(`${projectURL}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    if (response.status === 401 && authenticated && canRefresh) {
      session = await refreshSession();
      return request(path, options, false);
    }
    return readResponse(response);
  }

  function validatePortfolioData(data) {
    const validObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
    const requiredArrays = [
      data && data.navigation,
      data && data.education && data.education.items,
      data && data.skills && data.skills.items,
      data && data.projects && data.projects.items,
      data && data.businesses && data.businesses.items,
      data && data.organization && data.organization.photos,
      data && data.interests,
      data && data.gallery,
      data && data.contacts,
      data && data.footer && data.footer.links
    ];
    if (!validObject(data) || !validObject(data.profile) ||
        typeof data.profile.name !== "string" || requiredArrays.some(value => !Array.isArray(value))) {
      throw new Error("Struktur JSON tidak lengkap. Pertahankan objek dan daftar utama data portofolio.");
    }
    return data;
  }

  async function fetchPortfolioContent(authenticated) {
    const rows = await request(
      "/rest/v1/portfolio_content?id=eq.main&select=content",
      { authenticated }
    );
    if (!Array.isArray(rows)) throw new Error("Respons database portofolio tidak valid.");
    if (!rows.length) return null;
    return validatePortfolioData(rows[0].content);
  }

  async function loadPublicContent(fallback) {
    if (!configured) {
      return {
        data: fallback,
        message: "Supabase belum dikonfigurasi; konten bawaan sedang ditampilkan."
      };
    }
    try {
      const content = await fetchPortfolioContent(false);
      if (!content) {
        return {
          data: fallback,
          message: "Database belum memiliki konten; konten bawaan sedang ditampilkan."
        };
      }
      return { data: content, message: "" };
    } catch (error) {
      return {
        data: fallback,
        message: `Database tidak dapat dimuat; konten bawaan sedang ditampilkan. ${error.message}`
      };
    }
  }

  async function signIn(email, password) {
    const session = await request(
      "/auth/v1/token?grant_type=password",
      { method: "POST", body: { email, password } }
    );
    setSession(session);
    return session.user;
  }

  async function loadAdminContent(fallback) {
    const content = await fetchPortfolioContent(true);
    return {
      content: content || validatePortfolioData(fallback),
      exists: Boolean(content)
    };
  }

  async function savePortfolioContent(content, exists) {
    validatePortfolioData(content);
    const row = { id: "main", content, updated_at: new Date().toISOString() };
    if (exists) {
      await request(
        "/rest/v1/portfolio_content?id=eq.main",
        { method: "PATCH", body: row, authenticated: true, prefer: "return=minimal" }
      );
    } else {
      await request(
        "/rest/v1/portfolio_content",
        { method: "POST", body: row, authenticated: true, prefer: "return=minimal" }
      );
    }
    return true;
  }

  async function loadComments(includeAll = false) {
    const fields = includeAll
      ? "id,name,message,status,created_at"
      : "id,name,message,created_at";
    const visibilityFilter = includeAll ? "" : "&status=eq.approved";
    const limit = includeAll ? 200 : 50;
    const rows = await request(
      `/rest/v1/portfolio_comments?select=${fields}${visibilityFilter}&order=created_at.desc&limit=${limit}`,
      { authenticated: includeAll }
    );
    if (!Array.isArray(rows)) throw new Error("Respons komentar dari database tidak valid.");
    return rows;
  }

  async function submitComment(name, message) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (cleanName.length < 1 || cleanName.length > 60) {
      throw new Error("Nama panggilan harus berisi 1–60 karakter.");
    }
    if (cleanMessage.length < 1 || cleanMessage.length > 2000) {
      throw new Error("Komentar harus berisi 1–2000 karakter.");
    }
    await request("/rest/v1/portfolio_comments", {
      method: "POST",
      body: { name: cleanName, message: cleanMessage },
      prefer: "return=minimal"
    });
  }

  async function updateCommentStatus(id, status) {
    if (!Number.isSafeInteger(id) || id < 1 ||
        !["pending", "approved", "rejected"].includes(status)) {
      throw new Error("Permintaan moderasi komentar tidak valid.");
    }
    await request(`/rest/v1/portfolio_comments?id=eq.${id}`, {
      method: "PATCH",
      body: { status },
      authenticated: true,
      prefer: "return=minimal"
    });
  }

  async function deleteComment(id) {
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new Error("ID komentar tidak valid.");
    }
    await request(`/rest/v1/portfolio_comments?id=eq.${id}`, {
      method: "DELETE",
      authenticated: true,
      prefer: "return=minimal"
    });
  }

  async function signOut() {
    const session = getSession();
    if (!session) return;
    try {
      await request("/auth/v1/logout", {
        method: "POST",
        authenticated: true
      });
    } finally {
      clearSession();
    }
  }

  window.portfolioStore = {
    isConfigured: () => configured,
    hasSession: () => Boolean(getSession()),
    loadPublicContent,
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
