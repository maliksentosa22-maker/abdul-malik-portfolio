document.addEventListener("DOMContentLoaded", () => {
  const store = window.portfolioStore;
  const authView = document.getElementById("authView");
  const adminApp = document.getElementById("adminApp");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarScrim = document.getElementById("sidebarScrim");
  const adminNavigation = document.getElementById("adminNavigation");
  const dashboardView = document.getElementById("dashboardView");
  const dashboardSkeleton = document.getElementById("dashboardSkeleton");
  const dashboardContent = document.getElementById("dashboardContent");
  const accountPanel = document.getElementById("accountPanel");
  const activityRange = document.getElementById("activityRange");
  const commentSearch = document.getElementById("commentSearch");
  const commentSort = document.getElementById("commentSort");
  const commentPageSummary = document.getElementById("commentPageSummary");
  const previousCommentPage = document.getElementById("commentPreviousPage");
  const nextCommentPage = document.getElementById("commentNextPage");
  const confirmDialog = document.getElementById("adminConfirmDialog");
  const confirmDialogMessage = document.getElementById("confirmDialogMessage");
  const confirmDialogAccept = document.getElementById("confirmDialogAccept");
  const escapeMarkup = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
  const loginForm = document.getElementById("loginForm");
  const editorPanel = document.getElementById("editorPanel");
  const accountForm = document.getElementById("accountForm");
  const accountStatus = document.getElementById("accountStatus");
  const commentsPanel = document.getElementById("commentsPanel");
  const setupNotice = document.getElementById("setupNotice");
  const statusMessage = document.getElementById("statusMessage");
  const commentStatus = document.getElementById("commentStatus");
  const adminCommentList = document.getElementById("adminCommentList");
  const adminNotifications = document.getElementById("adminNotifications");
  const unreadNotificationCount = document.getElementById("unreadNotificationCount");
  const commentFilter = document.getElementById("commentFilter");
  const editorNavigation = document.getElementById("editorNavigation");
  const editorSectionHelp = document.getElementById("editorSectionHelp");
  const visualEditor = document.getElementById("visualEditor");
  const editorDirtyState = document.getElementById("editorDirtyState");
  const saveButton = document.getElementById("saveButton");
  const notificationSound = document.getElementById("notificationSound");
  const soundStorageKey = "portfolio-admin-notification-sound";
  const editorSections = [
    {
      id: "profile",
      label: "Profil",
      help: "Nama, peran, foto profil, dan teks yang tampil pada bagian pembuka.",
      fields: ["profile.name", "profile.roles", "profile.tagline", "profile.heroHeadline", "profile.heroSubheadline", "profile.availability", "profile.heroImage", "profile.aboutImage", "profile.aboutImageAlt"]
    },
    {
      id: "about",
      label: "Tentang & Pendidikan",
      help: "Perbarui ringkasan, biografi, fakta profil, keahlian, dan informasi pendidikan.",
      fields: ["profile.introduction", "profile.biography", "profile.facts", "profile.tags", "education"]
    },
    {
      id: "skills",
      label: "Keahlian",
      help: "Tambah, edit, atau hapus bidang keahlian dan tag teknologinya.",
      fields: ["skills"]
    },
    {
      id: "projects",
      label: "Proyek",
      help: "Kelola ringkasan studi kasus, kontribusi, hasil atau pembelajaran, tautan demo, dan repositori setiap proyek.",
      fields: ["projects.subtitle", "projects.filters", "projects.items"]
    },
    {
      id: "experience",
      label: "Pengalaman & Usaha",
      help: "Atur daftar pengalaman usaha yang ditampilkan pada website publik.",
      fields: ["businesses"]
    },
    {
      id: "organization",
      label: "Organisasi",
      help: "Kelola jabatan, deskripsi, nilai, dan dokumentasi organisasi.",
      fields: ["organization"]
    },
    {
      id: "gallery",
      label: "Galeri",
      help: "Tambah atau hapus foto galeri. Unggah gambar JPG, PNG, WebP, atau GIF hingga 5 MB.",
      fields: ["gallery"]
    },
    {
      id: "contact",
      label: "Kontak & Website",
      help: "Perbarui tautan kontak, menu navigasi, minat, dan teks footer.",
      fields: ["contacts", "navigation", "interests", "footer"]
    }
  ];
  const fieldLabels = {
    name: "Nama",
    roles: "Profesi / peran",
    tagline: "Tagline",
    heroHeadline: "Judul utama",
    heroSubheadline: "Deskripsi singkat",
    availability: "Status ketersediaan",
    introduction: "Ringkasan profil",
    biography: "Biografi",
    heroImage: "Foto profil utama",
    aboutImage: "Foto pada bagian About",
    aboutImageAlt: "Deskripsi foto About",
    facts: "Informasi profil",
    tags: "Keahlian dan kata kunci",
    title: "Judul",
    subtitle: "Teks pengantar",
    description: "Deskripsi",
    image: "Gambar",
    imageAlt: "Deskripsi gambar",
    src: "Lokasi gambar",
    alt: "Deskripsi foto",
    category: "Kategori",
    featured: "Tampilkan sebagai proyek unggulan",
    detail: "Detail tambahan",
    role: "Peran saya",
    challenge: "Tantangan",
    approach: "Pendekatan",
    outcome: "Hasil atau pembelajaran",
    demoUrl: "Tautan demo",
    repositoryUrl: "Tautan repositori GitHub",
    screenshots: "Screenshot proyek",
    filters: "Filter kategori",
    icon: "Ikon",
    link: "Tautan",
    url: "Alamat tautan",
    positions: "Jabatan / posisi",
    values: "Nilai organisasi",
    photos: "Foto organisasi",
    type: "Jenis kontak",
    label: "Label",
    value: "Nilai / alamat",
    quote: "Kutipan footer",
    links: "Tautan footer",
    navigation: "Navigasi website",
    interests: "Minat"
  };

  let pollingTimer = null;
  let commentsLoadPromise = null;
  let previousUnreadCount = null;
  let commentSnapshot = "";
  let notificationSnapshot = "";
  let audioContext = null;
  let workingContent = null;
  let activeEditorSection = "profile";
  let dashboardComments = [];
  let dashboardNotifications = [];
  let dashboardUnreadCount = 0;
  let dashboardSnapshot = "";
  let currentCommentPage = 1;
  const commentsPerPage = 10;
  let hasUnsavedChanges = false;
  let editorBusy = false;
  let statusTimer = 0;

  notificationSound.checked = localStorage.getItem(soundStorageKey) === "true";
  document.documentElement.dataset.theme = localStorage.getItem("portfolio-admin-theme") === "light" ? "light" : "dark";
  const themeToggle = document.getElementById("themeToggle");
  themeToggle.setAttribute(
    "aria-label",
    `Aktifkan mode ${document.documentElement.dataset.theme === "light" ? "gelap" : "terang"}`
  );

  const showStatus = (message, type) => {
    statusMessage.textContent = message;
    statusMessage.className = `notice global-notice notice-${type}`;
    statusMessage.hidden = false;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => { statusMessage.hidden = true; }, 6000);
  };

  const showAccountStatus = (message, type) => {
    accountStatus.textContent = message;
    accountStatus.className = `notice notice-${type}`;
    accountStatus.hidden = false;
  };

  function askForConfirmation(message, { label = "Lanjutkan", danger = false } = {}) {
    confirmDialogMessage.textContent = message;
    confirmDialogAccept.textContent = label;
    confirmDialogAccept.className = `button ${danger ? "button-danger" : "button-primary"}`;
    confirmDialog.returnValue = "";
    confirmDialog.showModal();
    return new Promise(resolve => {
      confirmDialog.addEventListener("close", () => {
        resolve(confirmDialog.returnValue === "confirm");
      }, { once: true });
    });
  }

  const setBusy = busy => {
    editorBusy = busy;
    saveButton.disabled = busy || !hasUnsavedChanges;
    document.getElementById("reloadButton").disabled = busy;
  };

  async function loadContent() {
    setBusy(true);
    try {
      workingContent = await store.loadAdminContent();
      hasUnsavedChanges = false;
      renderEditorNavigation();
      renderEditor();
      dashboardSnapshot = "";
      renderDashboard(true);
      updateDirtyState();
      showStatus("Konten berhasil dimuat dari database.", "success");
    } catch (error) {
      showStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  function getContentValue(path) {
    return path.split(".").reduce((value, part) => value == null ? undefined : value[part], workingContent);
  }

  function setContentValue(path, value) {
    const parts = path.split(".");
    const key = parts.pop();
    const parent = parts.reduce((target, part) => target[part], workingContent);
    parent[key] = value;
  }

  function updateDirtyState() {
    editorDirtyState.textContent = hasUnsavedChanges
      ? "Ada perubahan yang belum disimpan."
      : "Semua perubahan sudah tersimpan.";
    editorDirtyState.classList.toggle("is-dirty", hasUnsavedChanges);
    saveButton.disabled = editorBusy || !hasUnsavedChanges;
  }

  function markContentChanged() {
    hasUnsavedChanges = true;
    updateDirtyState();
  }

  function labelForPath(path) {
    if (path === "footer.tagline") return "Tagline footer";
    if (path === "profile.tagline") return "Tagline profil";
    const key = path.split(".").pop();
    return fieldLabels[key] || key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, char => char.toUpperCase());
  }

  function renderEditorNavigation() {
    editorNavigation.replaceChildren();
    editorSections.forEach(section => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `editor-tab${section.id === activeEditorSection ? " is-active" : ""}`;
      button.textContent = section.label;
      button.dataset.editorSection = section.id;
      button.setAttribute("aria-current", section.id === activeEditorSection ? "page" : "false");
      editorNavigation.append(button);
    });
  }

  function createBlankItem(template) {
    if (Array.isArray(template)) return template.length && typeof template[0] === "string" ? "" : [];
    if (template && typeof template === "object") {
      return Object.fromEntries(Object.entries(template).map(([key, value]) => [key, createBlankItem(value)]));
    }
    if (typeof template === "boolean") return false;
    if (typeof template === "number") return 0;
    return "";
  }

  function defaultItemForPath(path, items) {
    if (items.length) return createBlankItem(items[0]);
    const templatePath = path.replace(/\.\d+(?=\.|$)/g, ".0");
    const defaults = {
      "education.items": { title: "", image: "", imageAlt: "", details: [] },
      "education.items.0.details": { label: "", value: "" },
      "skills.items": { title: "", description: "", image: "", imageAlt: "", tags: [] },
      "projects.filters": { label: "", value: "" },
      "projects.items": { title: "", category: "web", featured: false, image: "", imageAlt: "", description: "", tags: [], role: "", challenge: "", approach: "", outcome: "", demoUrl: "", repositoryUrl: "", detail: "" },
      "projects.items.0.screenshots": { src: "", alt: "", label: "" },
      "businesses.items": { icon: "", category: "", title: "", description: "", tags: [], link: { label: "", url: "" } },
      "organization.photos": { src: "", alt: "" },
      gallery: { src: "", alt: "" },
      contacts: { type: "website", label: "", value: "", url: "" },
      navigation: { label: "", id: "" },
      interests: { title: "" },
      "profile.facts": { label: "", value: "" }
    };
    if (/^projects\.items\.0\.(images|screenshots)$/.test(templatePath)) {
      return { src: "", alt: "", label: "" };
    }
    if (Object.prototype.hasOwnProperty.call(defaults, templatePath)) return createBlankItem(defaults[templatePath]);
    return "";
  }

  function addEditorAction(label, action, path, index = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = action === "remove" ? "button button-danger editor-remove" : "button button-secondary editor-add";
    button.textContent = label;
    button.dataset.editorAction = action;
    button.dataset.editorPath = path;
    if (index !== "") button.dataset.editorIndex = String(index);
    return button;
  }

  function renderEditorValue(path, label, value, options = {}) {
    if (Array.isArray(value)) {
      const section = document.createElement("section");
      section.className = "editor-array";
      const heading = document.createElement("div");
      heading.className = "editor-array-heading";
      const title = document.createElement("h3");
      title.textContent = `${label} (${value.length})`;
      heading.append(title, addEditorAction("Tambah", "add", path));
      section.append(heading);
      if (!value.length) {
        const empty = document.createElement("p");
        empty.className = "editor-empty";
        empty.textContent = "Belum ada data. Pilih Tambah untuk membuat item.";
        section.append(empty);
      }
      value.forEach((item, index) => {
        const itemPath = `${path}.${index}`;
        if (item && typeof item === "object" && !Array.isArray(item)) {
          const card = document.createElement("article");
          card.className = "editor-item-card";
          const title = document.createElement("h4");
          title.className = "editor-item-title";
          title.textContent = `${label} ${index + 1}${item.title || item.name ? ` · ${item.title || item.name}` : ""}`;
          const remove = addEditorAction("Hapus item", "remove", path, index);
          const itemHeading = document.createElement("div");
          itemHeading.className = "editor-item-heading";
          itemHeading.append(title, remove);
          card.append(itemHeading);
          Object.entries(item).forEach(([key, child]) => {
            card.append(renderEditorValue(`${itemPath}.${key}`, labelForPath(key), child));
          });
          section.append(card);
        } else {
          const row = document.createElement("div");
          row.className = "editor-list-row";
          row.append(renderEditorValue(itemPath, `${label} ${index + 1}`, item, { compact: true }));
          row.append(addEditorAction("Hapus", "remove", path, index));
          section.append(row);
        }
      });
      return section;
    }

    if (value && typeof value === "object") {
      const group = document.createElement("fieldset");
      group.className = options.compact ? "editor-object editor-object-compact" : "editor-object";
      if (!options.compact) {
        const legend = document.createElement("legend");
        legend.textContent = label;
        group.append(legend);
      }
      const fields = document.createElement("div");
      fields.className = "editor-fields";
      Object.entries(value).forEach(([key, child]) => {
        fields.append(renderEditorValue(`${path}.${key}`, labelForPath(key), child));
      });
      group.append(fields);
      return group;
    }

    const field = document.createElement("div");
    field.className = `editor-field${options.compact ? " editor-field-compact" : ""}`;
    let inputLabel = document.createElement("label");
    inputLabel.textContent = label;
    let input;
    if (typeof value === "boolean") {
      const checkboxLabel = document.createElement("label");
      checkboxLabel.className = "editor-checkbox";
      input = document.createElement("input");
      input.type = "checkbox";
      input.checked = value;
      checkboxLabel.append(input, document.createTextNode(label));
      field.append(checkboxLabel);
    } else {
      const lastKey = path.split(".").pop();
      const longText = /description|biography|introduction|headline|detail|quote|tagline|subtitle|challenge|approach|outcome/i.test(lastKey) ||
        (typeof value === "string" && value.length > 110);
      input = document.createElement(longText ? "textarea" : "input");
      input.id = `content-${path.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
      inputLabel.htmlFor = input.id;
      if (!longText) input.type = "text";
      input.value = value == null ? "" : String(value);
      input.autocomplete = "off";
      input.spellcheck = false;
      input.dataset.contentPath = path;
      field.append(inputLabel, input);
    }
    if (typeof value === "boolean") {
      input.dataset.contentPath = path;
    }

    if (typeof value === "string" && isImagePath(path)) {
      const preview = document.createElement("img");
      preview.className = "editor-image-preview";
      preview.alt = `${label} saat ini`;
      preview.src = safeImageSource(value);
      preview.hidden = !value;
      preview.addEventListener("error", () => { preview.hidden = true; });
      const uploadInput = document.createElement("input");
      uploadInput.type = "file";
      uploadInput.accept = "image/jpeg,image/png,image/webp,image/gif";
      uploadInput.className = "editor-file-input";
      uploadInput.dataset.imageUpload = path;
      uploadInput.setAttribute("aria-label", `Unggah ${label}`);
      const uploadLabel = document.createElement("label");
      uploadLabel.className = "button button-secondary editor-upload-button";
      uploadLabel.textContent = "Pilih gambar";
      uploadLabel.append(uploadInput);
      const imageControls = document.createElement("div");
      imageControls.className = "editor-image-controls";
      imageControls.append(preview, uploadLabel);
      field.append(imageControls);
    }
    return field;
  }

  function isImagePath(path) {
    const key = path.split(".").pop().toLowerCase();
    return /image|photo|picture|^src$|^logo$|favicon/.test(key) && !/(alt|layout)/.test(key);
  }

  function safeImageSource(value) {
    const source = String(value || "").trim();
    if (/^(https?:\/\/|\/|assets\/)/i.test(source)) return source;
    return "";
  }

  function renderEditor() {
    if (!workingContent) return;
    const section = editorSections.find(item => item.id === activeEditorSection) || editorSections[0];
    editorSectionHelp.textContent = section.help;
    visualEditor.replaceChildren();
    section.fields.forEach(path => {
      const value = getContentValue(path);
      if (value !== undefined) visualEditor.append(renderEditorValue(path, labelForPath(path), value));
    });
    renderEditorNavigation();
    updateDirtyState();
  }

  function setAdminProfile(email) {
    const adminEmail = email || "";
    const username = adminEmail.split("@")[0] || "admin";
    const name = username.split(/[._-]+/).filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ") || "Admin";
    const initials = username.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "AD";
    document.getElementById("welcomeTitle").textContent = `${getGreeting()}, ${name}`;
    document.getElementById("dashboardDate").textContent =
      new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    document.getElementById("adminAvatar").textContent = initials;
    document.getElementById("sidebarAdminEmail").textContent = adminEmail || "Administrator";
    document.getElementById("headerAdminEmail").textContent = adminEmail;
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat pagi";
    if (hour < 15) return "Selamat siang";
    if (hour < 18) return "Selamat sore";
    return "Selamat malam";
  }

  function showAdminView(view) {
    const views = {
      overview: dashboardView,
      content: editorPanel,
      comments: commentsPanel,
      account: accountPanel
    };
    if (!Object.prototype.hasOwnProperty.call(views, view)) return;
    Object.entries(views).forEach(([name, panel]) => { panel.hidden = name !== view; });
    adminNavigation.querySelectorAll("[data-admin-view]").forEach(button => {
      const active = button.dataset.adminView === view;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    document.getElementById("currentPageTitle").textContent = {
      overview: "Ikhtisar",
      content: "Konten website",
      comments: "Komentar",
      account: "Akun & keamanan"
    }[view];
    if (view === "content") renderEditor();
    adminApp.classList.remove("is-sidebar-open");
    updateSidebarToggle();
  }

  function renderDashboard(force = false) {
    if (!workingContent) return;
    const projects = Array.isArray(workingContent.projects?.items) ? workingContent.projects.items : [];
    const skills = Array.isArray(workingContent.skills?.items) ? workingContent.skills.items : [];
    const gallery = Array.isArray(workingContent.gallery) ? workingContent.gallery : [];
    const snapshot = JSON.stringify([
      projects.map(project => [project.title, project.category]),
      skills.length,
      gallery.length,
      dashboardComments.map(comment => [comment.id, comment.status, comment.created_at]),
      dashboardNotifications.map(notification => [notification.id, notification.is_read]),
      dashboardUnreadCount,
      activityRange.value
    ]);
    if (!force && snapshot === dashboardSnapshot) return;
    dashboardSnapshot = snapshot;
    dashboardSkeleton.hidden = true;
    dashboardContent.hidden = false;
    document.getElementById("statProjects").textContent = String(projects.length);
    document.getElementById("statSkills").textContent = String(skills.length);
    document.getElementById("statGallery").textContent = String(gallery.length);
    const pendingCount = dashboardComments.filter(comment => comment.status === "pending").length;
    document.getElementById("statPendingComments").textContent = String(pendingCount);
    renderActivityChart();
    renderProjectCategories(projects);
    renderCommentSummary();
    renderRecentComments();
    renderDashboardNotifications();
  }

  function renderActivityChart() {
    const days = Number(activityRange.value) || 7;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const counts = Array.from({ length: days }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (days - index - 1));
      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const count = dashboardComments.filter(comment => {
        const created = new Date(comment.created_at);
        return !Number.isNaN(created.getTime()) &&
          `${created.getFullYear()}-${created.getMonth()}-${created.getDate()}` === dateKey;
      }).length;
      return { date, count };
    });
    const total = counts.reduce((sum, item) => sum + item.count, 0);
    const currentPeriodStart = new Date(today);
    currentPeriodStart.setDate(today.getDate() - days + 1);
    const previousPeriodStart = new Date(currentPeriodStart);
    previousPeriodStart.setDate(currentPeriodStart.getDate() - days);
    const previousTotal = dashboardComments.filter(comment => {
      const created = new Date(comment.created_at);
      if (Number.isNaN(created.getTime())) return false;
      created.setHours(0, 0, 0, 0);
      return created >= previousPeriodStart && created < currentPeriodStart;
    }).length;
    const difference = total - previousTotal;
    const comparison = difference === 0 ? "setara" : `${difference > 0 ? "+" : "−"}${Math.abs(difference)}`;
    const maxValue = Math.max(2, ...counts.map(item => item.count));
    const width = 640;
    const height = 190;
    const left = 34;
    const right = 12;
    const top = 14;
    const bottom = 31;
    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;
    const points = counts.map((item, index) => ({
      ...item,
      x: left + (counts.length === 1 ? chartWidth / 2 : index * chartWidth / (counts.length - 1)),
      y: top + chartHeight - (item.count / maxValue) * chartHeight
    }));
    const linePath = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)} ${height - bottom} L${points[0].x.toFixed(1)} ${height - bottom} Z`;
    const labelStep = days > 10 ? 5 : 1;
    const grid = [0, .5, 1].map(fraction => {
      const y = top + chartHeight * fraction;
      const value = Math.round(maxValue * (1 - fraction));
      return `<line class="chart-grid-line" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"></line><text class="chart-axis-label" x="${left - 9}" y="${y + 3}" text-anchor="end">${value}</text>`;
    }).join("");
    const labels = points.map((point, index) => {
      if (index % labelStep !== 0 && index !== points.length - 1) return "";
      return `<text class="chart-axis-label" x="${point.x}" y="${height - 7}" text-anchor="middle">${point.date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</text>`;
    }).join("");
    const dots = points.map(point => {
      const label = point.date.toLocaleDateString("id-ID", { dateStyle: "long" });
      return `<circle class="chart-point" cx="${point.x}" cy="${point.y}" r="3.5"><title>${escapeMarkup(label)}: ${point.count} komentar</title></circle>`;
    }).join("");
    document.getElementById("activityChart").innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">
        <defs><linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#68adff" stop-opacity=".24"></stop><stop offset="1" stop-color="#68adff" stop-opacity="0"></stop></linearGradient></defs>
        ${grid}<path class="chart-area" d="${areaPath}"></path><path class="chart-line" d="${linePath}"></path>${dots}${labels}
      </svg>`;
    document.getElementById("activitySummary").textContent =
      `${total} komentar · ${comparison} dari periode sebelumnya · maksimum 200 komentar terbaru`;
    document.getElementById("activityChart").setAttribute("aria-label", `${total} komentar masuk dalam ${days} hari terakhir dari komentar terbaru yang dimuat`);
  }

  function renderProjectCategories(projects) {
    const chart = document.getElementById("projectCategoryChart");
    chart.replaceChildren();
    if (!projects.length) {
      const empty = document.createElement("p");
      empty.className = "editor-empty";
      empty.textContent = "Belum ada proyek untuk ditampilkan.";
      chart.append(empty);
      return;
    }
    const labels = { web: "Web", business: "Bisnis", trading: "Trading", robotics: "Robotika", iot: "Internet of Things" };
    const counts = new Map();
    projects.forEach(project => {
      const key = String(project.category || "lainnya").trim().toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    [...counts.entries()].sort((first, second) => second[1] - first[1]).forEach(([key, count]) => {
      const row = document.createElement("div");
      row.className = "category-row";
      const heading = document.createElement("div");
      heading.className = "category-row-heading";
      const label = document.createElement("span");
      label.textContent = labels[key] || key.replace(/[-_]/g, " ").replace(/\b\w/g, char => char.toUpperCase());
      const value = document.createElement("strong");
      value.textContent = String(count);
      heading.append(label, value);
      const track = document.createElement("div");
      track.className = "category-track";
      track.setAttribute("role", "img");
      track.setAttribute("aria-label", `${label.textContent}: ${count} proyek`);
      const fill = document.createElement("span");
      fill.className = "category-fill";
      const fillWidth = Math.max(7, count / projects.length * 100);
      fill.style.width = "0";
      track.append(fill);
      row.append(heading, track);
      chart.append(row);
      requestAnimationFrame(() => { fill.style.width = `${fillWidth}%`; });
    });
  }

  function renderCommentSummary() {
    const statuses = [
      { key: "approved", label: "Dipublikasikan", color: "#67ddb1" },
      { key: "pending", label: "Menunggu", color: "#f2c56b" },
      { key: "rejected", label: "Ditolak", color: "#ff8a9a" },
      { key: "spam", label: "Spam", color: "#9474ff" }
    ];
    const total = dashboardComments.length;
    let cursor = 0;
    const segments = statuses.map(status => {
      const count = dashboardComments.filter(comment => comment.status === status.key).length;
      const start = cursor;
      cursor += total ? count / total * 360 : 0;
      return { ...status, count, start, end: cursor };
    });
    const donut = document.getElementById("commentDonut");
    donut.style.background = total
      ? `conic-gradient(from -90deg, ${segments.map(segment => `${segment.color} ${segment.start}deg ${segment.end}deg`).join(", ")})`
      : "conic-gradient(from -90deg, #4488ef 0deg 360deg)";
    donut.setAttribute("aria-label", `${total} komentar terbaru terbagi menurut status moderasi`);
    document.getElementById("commentDonutTotal").textContent = String(total);
    const legend = document.getElementById("commentStatusLegend");
    legend.replaceChildren();
    segments.forEach(segment => {
      const item = document.createElement("div");
      item.className = "legend-item";
      const dot = document.createElement("span");
      dot.className = "legend-dot";
      dot.style.setProperty("--legend-color", segment.color);
      const label = document.createElement("span");
      label.textContent = segment.label;
      const count = document.createElement("strong");
      count.textContent = String(segment.count);
      item.append(dot, label, count);
      legend.append(item);
    });
  }

  function renderRecentComments() {
    const list = document.getElementById("dashboardRecentComments");
    list.replaceChildren();
    const comments = [...dashboardComments]
      .sort((first, second) => new Date(second.created_at) - new Date(first.created_at))
      .slice(0, 4);
    if (!comments.length) {
      const empty = document.createElement("p");
      empty.className = "editor-empty";
      empty.textContent = "Belum ada aktivitas komentar.";
      list.append(empty);
      return;
    }
    comments.forEach(comment => {
      const item = document.createElement("article");
      item.className = "recent-activity-item";
      const avatar = document.createElement("span");
      avatar.className = "recent-avatar";
      avatar.textContent = String(comment.name || "A").trim().charAt(0).toUpperCase() || "A";
      const copy = document.createElement("div");
      copy.className = "recent-copy";
      const name = document.createElement("strong");
      name.textContent = comment.name;
      const excerpt = document.createElement("p");
      excerpt.textContent = comment.message;
      const time = document.createElement("time");
      const created = new Date(comment.created_at);
      time.textContent = Number.isNaN(created.getTime())
        ? ""
        : created.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
      copy.append(name, excerpt);
      copy.append(time);
      const status = document.createElement("span");
      status.className = `status-pill status-pill-${comment.status}`;
      status.textContent = {
        pending: "Menunggu",
        approved: "Tayang",
        rejected: "Ditolak",
        spam: "Spam"
      }[comment.status] || "Terkirim";
      item.append(avatar, copy, status);
      list.append(item);
    });
  }

  function renderDashboardNotifications() {
    const list = document.getElementById("dashboardNotificationsList");
    list.replaceChildren();
    document.getElementById("dashboardNotificationCount").textContent =
      `${dashboardUnreadCount} belum dibaca · ${dashboardNotifications.length} terbaru`;
    if (!dashboardNotifications.length) {
      const empty = document.createElement("p");
      empty.className = "editor-empty";
      empty.textContent = "Tidak ada notifikasi baru.";
      list.append(empty);
      return;
    }
    dashboardNotifications.slice(0, 4).forEach(notification => {
      const item = document.createElement("article");
      item.className = `dashboard-notification${Number(notification.is_read) ? "" : " is-unread"}`;
      const marker = document.createElement("span");
      marker.className = "notification-marker";
      marker.setAttribute("aria-hidden", "true");
      const content = document.createElement("div");
      content.className = "dashboard-notification-copy";
      const name = document.createElement("strong");
      name.textContent = notification.name;
      const message = document.createElement("p");
      message.textContent = notification.message;
      content.append(name, message);
      const open = document.createElement("button");
      open.type = "button";
      open.className = "text-action";
      open.textContent = "Tinjau";
      open.dataset.dashboardNotification = String(notification.id);
      open.dataset.commentId = String(notification.comment_id);
      item.append(marker, content, open);
      list.append(item);
    });
  }

  function getFilteredComments() {
    const status = commentFilter.value;
    const query = commentSearch.value.trim().toLocaleLowerCase("id-ID");
    const comments = dashboardComments.filter(comment => {
      const statusMatches = status === "all" || comment.status === status;
      const queryMatches = !query ||
        `${comment.name || ""} ${comment.message || ""}`.toLocaleLowerCase("id-ID").includes(query);
      return statusMatches && queryMatches;
    });
    comments.sort((first, second) => {
      const difference = new Date(first.created_at) - new Date(second.created_at);
      return commentSort.value === "oldest" ? difference : -difference;
    });
    return comments;
  }

  function renderAdminCommentList() {
    const comments = getFilteredComments();
    const pageCount = Math.max(1, Math.ceil(comments.length / commentsPerPage));
    currentCommentPage = Math.min(Math.max(1, currentCommentPage), pageCount);
    const firstItem = (currentCommentPage - 1) * commentsPerPage;
    const pageItems = comments.slice(firstItem, firstItem + commentsPerPage);
    adminCommentList.replaceChildren();
    if (!pageItems.length) {
      const empty = document.createElement("p");
      empty.className = "comment-empty";
      empty.textContent = comments.length ? "Tidak ada komentar pada halaman ini." : "Tidak ada komentar yang cocok dengan filter.";
      adminCommentList.append(empty);
    } else {
      pageItems.forEach(comment => adminCommentList.append(renderAdminComment(comment)));
    }
    commentPageSummary.textContent = `Halaman ${currentCommentPage} dari ${pageCount} · ${comments.length} komentar`;
    previousCommentPage.disabled = currentCommentPage <= 1;
    nextCommentPage.disabled = currentCommentPage >= pageCount;
    document.getElementById("commentPagination").hidden = comments.length <= commentsPerPage;
    return comments.length;
  }

  async function openNotificationComment(notificationId, commentId) {
    await store.markNotificationRead(Number(notificationId));
    commentFilter.value = "all";
    commentSearch.value = "";
    currentCommentPage = 1;
    showAdminView("comments");
    if (!await loadComments({ force: true })) return;
    const index = getFilteredComments().findIndex(comment => String(comment.id) === String(commentId));
    if (index < 0) {
      setCommentStatus("Komentar ini tidak lagi tersedia dalam daftar terbaru.", "info");
      return;
    }
    currentCommentPage = Math.floor(index / commentsPerPage) + 1;
    renderAdminCommentList();
    const target = adminCommentList.querySelector(`[data-comment-card-id="${CSS.escape(String(commentId))}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function setAdminView(view) {
    showAdminView(view);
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

  function makeCommentButton(comment, label, attribute) {
    const button = document.createElement("button");
    button.className = "button button-secondary";
    button.type = "button";
    button.textContent = label;
    button.dataset.commentId = String(comment.id);
    button.dataset[attribute] = "true";
    return button;
  }

  function renderAdminComment(comment) {
    const card = document.createElement("article");
    card.className = "admin-comment-card";
    card.dataset.commentCardId = String(comment.id);

    const heading = document.createElement("div");
    heading.className = "admin-comment-heading";
    const name = document.createElement("h3");
    name.textContent = comment.name;
    const status = document.createElement("span");
    status.className = `comment-badge comment-badge-${comment.status}`;
    status.textContent = {
      pending: "Menunggu",
      approved: "Dipublikasikan",
      rejected: "Ditolak",
      spam: "Spam"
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
      actions.append(makeModerationButton(comment, "Setujui & publikasikan", "approved"));
    }
    if (comment.status !== "pending") {
      actions.append(makeModerationButton(comment, "Kembalikan ke pending", "pending"));
    }
    if (comment.status !== "rejected") {
      actions.append(makeModerationButton(comment, "Tolak", "rejected"));
    }
    if (comment.status !== "spam") {
      actions.append(makeModerationButton(comment, "Tandai spam", "spam"));
    }
    actions.append(makeCommentButton(comment, "Hapus permanen", "commentDelete"));

    card.append(heading, time, message, actions);

    if (comment.status === "approved") {
      const replyEditor = document.createElement("div");
      replyEditor.className = "admin-reply-editor";
      const label = document.createElement("label");
      label.textContent = "Balasan publik · Abdul Malik";
      const textarea = document.createElement("textarea");
      textarea.maxLength = 2000;
      textarea.placeholder = "Tulis balasan untuk komentar ini...";
      textarea.value = comment.reply_message || "";
      textarea.dataset.replyFor = String(comment.id);
      const replyActions = document.createElement("div");
      replyActions.className = "admin-reply-editor-actions";
      replyActions.append(makeCommentButton(comment, comment.reply_message ? "Simpan perubahan" : "Kirim balasan", "replySave"));
      if (comment.reply_message) {
        replyActions.append(makeCommentButton(comment, "Hapus balasan", "replyDelete"));
      }
      replyEditor.append(label, textarea, replyActions);
      card.append(replyEditor);
    }
    return card;
  }

  function playNotificationSound() {
    if (!notificationSound.checked || !("AudioContext" in window)) return;
    audioContext = audioContext || new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.18);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
  }

  function renderNotifications(notifications, unreadCount) {
    unreadNotificationCount.textContent = String(unreadCount);
    const sidebarCount = document.getElementById("sidebarUnreadCount");
    sidebarCount.textContent = String(unreadCount);
    sidebarCount.hidden = unreadCount === 0;
    const snapshot = JSON.stringify([notifications, unreadCount]);
    if (snapshot === notificationSnapshot) return;
    notificationSnapshot = snapshot;
    adminNotifications.replaceChildren();
    if (!notifications.length) {
      const empty = document.createElement("p");
      empty.className = "comment-empty";
      empty.textContent = "Belum ada notifikasi komentar.";
      adminNotifications.append(empty);
      return;
    }

    notifications.forEach(notification => {
      const item = document.createElement("article");
      item.className = `admin-notification${Number(notification.is_read) ? "" : " is-unread"}`;
      const name = document.createElement("strong");
      name.textContent = notification.name;
      const excerpt = document.createElement("p");
      excerpt.textContent = notification.message;
      const time = document.createElement("time");
      const date = new Date(notification.created_at);
      time.dateTime = notification.created_at;
      time.textContent = Number.isNaN(date.getTime())
        ? notification.created_at
        : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      const open = document.createElement("button");
      open.type = "button";
      open.className = "button button-secondary";
      open.textContent = "Buka";
      open.dataset.notificationId = String(notification.id);
      open.dataset.commentId = String(notification.comment_id);
      item.append(name, excerpt, time, open);
      adminNotifications.append(item);
    });
  }

  function loadComments({ quiet = false, force = false } = {}) {
    if (commentsLoadPromise) return commentsLoadPromise;
    commentsLoadPromise = (async () => {
      if (!quiet) setCommentStatus("Memuat komentar...");
      try {
        const result = await store.loadComments(true);
        dashboardComments = result.comments;
        dashboardNotifications = result.notifications;
        dashboardUnreadCount = result.unreadCount;
        const snapshot = JSON.stringify([dashboardComments, dashboardNotifications, dashboardUnreadCount]);
        if (force || snapshot !== commentSnapshot) {
          commentSnapshot = snapshot;
          renderAdminCommentList();
        }
        renderNotifications(result.notifications, result.unreadCount);
        renderDashboard();
        if (previousUnreadCount !== null && result.unreadCount > previousUnreadCount) {
          playNotificationSound();
        }
        previousUnreadCount = result.unreadCount;
        if (!quiet) setCommentStatus(`${getFilteredComments().length} komentar cocok dengan filter.`);
        return true;
      } catch (error) {
        if (!quiet) setCommentStatus(error.message, "error");
        if (error.status === 401) stopCommentPolling();
        return false;
      } finally {
        commentsLoadPromise = null;
      }
    })();
    return commentsLoadPromise;
  }

  function startCommentPolling() {
    stopCommentPolling();
    pollingTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") loadComments({ quiet: true });
    }, 5000);
  }

  function stopCommentPolling() {
    if (pollingTimer !== null) {
      window.clearInterval(pollingTimer);
      pollingTimer = null;
    }
  }

  async function showEditor(adminSession = null) {
    authView.hidden = true;
    adminApp.hidden = false;
    loginForm.hidden = true;
    dashboardSkeleton.hidden = false;
    dashboardContent.hidden = true;
    dashboardSnapshot = "";
    commentSnapshot = "";
    notificationSnapshot = "";
    dashboardComments = [];
    dashboardNotifications = [];
    dashboardUnreadCount = 0;
    previousUnreadCount = null;
    if (adminSession?.email) {
      accountForm.email.value = adminSession.email;
      setAdminProfile(adminSession.email);
    }
    showAdminView("overview");
    await Promise.all([loadContent(), loadComments({ force: true })]);
    startCommentPolling();
  }

  async function restoreSession() {
    try {
      const adminSession = await store.checkAdminSession();
      await showEditor(adminSession);
    } catch (error) {
      if (error.status !== 401) {
        setupNotice.hidden = false;
        showStatus(error.message, "error");
        authView.hidden = false;
      }
    }
  }

  restoreSession();

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const adminSession = await store.signIn(loginForm.email.value.trim(), loginForm.password.value);
      loginForm.reset();
      await showEditor(adminSession);
    } catch (error) {
      if (error.status === 503 || error.message.includes("Backend PHP")) setupNotice.hidden = false;
      showStatus(error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  accountForm.addEventListener("submit", async event => {
    event.preventDefault();
    const email = accountForm.email.value.trim();
    const currentPassword = accountForm.currentPassword.value;
    const newPassword = accountForm.newPassword.value;
    const confirmPassword = accountForm.confirmPassword.value;
    if (newPassword !== confirmPassword) {
      showAccountStatus("Password baru dan konfirmasinya tidak sama.", "error");
      return;
    }
    if (newPassword !== "" && (newPassword.length < 12 || newPassword.length > 72)) {
      showAccountStatus("Password baru harus berisi 12–72 karakter.", "error");
      return;
    }

    const submitButton = accountForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const result = await store.updateAdminAccount(email, currentPassword, newPassword);
      accountForm.email.value = result.email;
      setAdminProfile(result.email);
      accountForm.currentPassword.value = "";
      accountForm.newPassword.value = "";
      accountForm.confirmPassword.value = "";
      showAccountStatus("Email/password admin berhasil diperbarui.", "success");
    } catch (error) {
      showAccountStatus(error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  function updateSidebarToggle() {
    const mobile = matchMedia("(max-width: 720px)").matches;
    const expanded = mobile
      ? adminApp.classList.contains("is-sidebar-open")
      : !adminApp.classList.contains("is-sidebar-collapsed");
    sidebarToggle.setAttribute("aria-expanded", String(expanded));
    sidebarToggle.setAttribute("aria-label", mobile
      ? (expanded ? "Tutup navigasi" : "Buka navigasi")
      : (expanded ? "Perkecil navigasi" : "Perbesar navigasi"));
  }

  adminNavigation.addEventListener("click", event => {
    const button = event.target.closest("[data-admin-view]");
    if (button) setAdminView(button.dataset.adminView);
  });

  adminApp.addEventListener("click", async event => {
    const rippleTarget = event.target.closest(".button, .admin-nav-link, .editor-tab, .quick-action, .icon-button");
    if (rippleTarget && !rippleTarget.disabled) {
      const bounds = rippleTarget.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple-effect";
      ripple.style.left = `${event.clientX - bounds.left}px`;
      ripple.style.top = `${event.clientY - bounds.top}px`;
      rippleTarget.append(ripple);
      window.setTimeout(() => ripple.remove(), 550);
    }

    const notificationButton = event.target.closest("[data-dashboard-notification]");
    if (notificationButton) {
      try {
        await openNotificationComment(
          notificationButton.dataset.dashboardNotification,
          notificationButton.dataset.commentId
        );
      } catch (error) {
        showStatus(error.message, "error");
      }
      return;
    }

    const quickAction = event.target.closest("[data-open-admin-view]");
    if (quickAction) {
      if (quickAction.dataset.editorSection) activeEditorSection = quickAction.dataset.editorSection;
      setAdminView(quickAction.dataset.openAdminView);
      return;
    }
  });

  sidebarToggle.addEventListener("click", () => {
    if (matchMedia("(max-width: 720px)").matches) {
      adminApp.classList.toggle("is-sidebar-open");
    } else {
      adminApp.classList.toggle("is-sidebar-collapsed");
    }
    updateSidebarToggle();
  });
  sidebarScrim.addEventListener("click", () => {
    adminApp.classList.remove("is-sidebar-open");
    updateSidebarToggle();
  });
  window.addEventListener("resize", () => {
    if (matchMedia("(max-width: 720px)").matches) adminApp.classList.remove("is-sidebar-collapsed");
    else adminApp.classList.remove("is-sidebar-open");
    updateSidebarToggle();
  }, { passive: true });

  themeToggle.addEventListener("click", event => {
    const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-admin-theme", theme);
    event.currentTarget.setAttribute("aria-label", `Aktifkan mode ${theme === "light" ? "gelap" : "terang"}`);
  });

  activityRange.addEventListener("change", () => renderDashboard(true));
  commentSearch.addEventListener("input", () => {
    currentCommentPage = 1;
    setCommentStatus(`${renderAdminCommentList()} komentar cocok dengan filter.`);
  });
  commentSort.addEventListener("change", () => {
    currentCommentPage = 1;
    setCommentStatus(`${renderAdminCommentList()} komentar cocok dengan filter.`);
  });
  previousCommentPage.addEventListener("click", () => {
    currentCommentPage -= 1;
    renderAdminCommentList();
  });
  nextCommentPage.addEventListener("click", () => {
    currentCommentPage += 1;
    renderAdminCommentList();
  });

  editorNavigation.addEventListener("click", event => {
    const button = event.target.closest("[data-editor-section]");
    if (!button) return;
    activeEditorSection = button.dataset.editorSection;
    renderEditor();
  });

  visualEditor.addEventListener("input", event => {
    const field = event.target;
    if (!field.dataset.contentPath || field.type === "checkbox") return;
    setContentValue(field.dataset.contentPath, field.value);
    if (isImagePath(field.dataset.contentPath)) {
      const preview = field.closest(".editor-field").querySelector(".editor-image-preview");
      const source = safeImageSource(field.value);
      preview.src = source;
      preview.hidden = !source;
    }
    markContentChanged();
  });

  visualEditor.addEventListener("change", async event => {
    const field = event.target;
    if (field.dataset.imageUpload) {
      const file = field.files && field.files[0];
      if (!file) return;
      const editorField = field.closest(".editor-field");
      const pathInput = editorField.querySelector("[data-content-path]");
      const preview = editorField.querySelector(".editor-image-preview");
      field.disabled = true;
      setBusy(true);
      showStatus("Mengunggah gambar...", "info");
      try {
        const path = await store.uploadImage(file);
        pathInput.value = path;
        preview.src = path;
        preview.hidden = false;
        setContentValue(field.dataset.imageUpload, path);
        markContentChanged();
        showStatus("Gambar berhasil diunggah. Simpan dan publikasikan untuk menerapkan perubahan.", "success");
      } catch (error) {
        showStatus(error.message, "error");
      } finally {
        field.disabled = false;
        field.value = "";
        setBusy(false);
      }
      return;
    }
    if (field.dataset.contentPath && field.type === "checkbox") {
      setContentValue(field.dataset.contentPath, field.checked);
      markContentChanged();
    }
  });

  visualEditor.addEventListener("click", async event => {
    const button = event.target.closest("[data-editor-action]");
    if (!button) return;
    const path = button.dataset.editorPath;
    const items = getContentValue(path);
    if (!Array.isArray(items)) {
      showStatus("Daftar ini tidak dapat diedit. Muat ulang data dan coba lagi.", "error");
      return;
    }
    if (button.dataset.editorAction === "add") {
      items.push(defaultItemForPath(path, items));
      markContentChanged();
      renderEditor();
      return;
    }
    const index = Number(button.dataset.editorIndex);
    if (!Number.isInteger(index) || index < 0 || index >= items.length) return;
    if (!await askForConfirmation("Hapus item ini dari website?", { label: "Hapus item", danger: true })) return;
    items.splice(index, 1);
    markContentChanged();
    renderEditor();
  });

  document.getElementById("reloadButton").addEventListener("click", async () => {
    if (hasUnsavedChanges && !await askForConfirmation("Batalkan semua perubahan yang belum disimpan?", { label: "Buang perubahan", danger: true })) return;
    loadContent();
  });
  document.getElementById("reloadCommentsButton").addEventListener("click", () => loadComments({ force: true }));
  commentFilter.addEventListener("change", () => {
    currentCommentPage = 1;
    setCommentStatus(`${renderAdminCommentList()} komentar cocok dengan filter.`);
  });
  notificationSound.addEventListener("change", () => {
    localStorage.setItem(soundStorageKey, String(notificationSound.checked));
    if (notificationSound.checked && "AudioContext" in window) {
      audioContext = audioContext || new AudioContext();
      audioContext.resume();
    }
  });

  adminNotifications.addEventListener("click", async event => {
    const button = event.target.closest("[data-notification-id]");
    if (!button) return;
    try {
      await openNotificationComment(button.dataset.notificationId, button.dataset.commentId);
    } catch (error) {
      setCommentStatus(error.message, "error");
    }
  });

  document.getElementById("markAllNotificationsRead").addEventListener("click", async () => {
    try {
      await store.markNotificationRead("all");
      await loadComments({ force: true });
    } catch (error) {
      setCommentStatus(error.message, "error");
    }
  });

  adminCommentList.addEventListener("click", async event => {
    const button = event.target.closest("[data-comment-id]");
    if (!button) return;
    const id = Number(button.dataset.commentId);
    const card = button.closest(".admin-comment-card");

    try {
      if (button.dataset.replySave) {
        const textarea = card.querySelector(`[data-reply-for="${CSS.escape(String(id))}"]`);
        button.disabled = true;
        await store.saveCommentReply(id, textarea.value);
        setCommentStatus("Balasan berhasil disimpan dan tampil di halaman publik.", "success");
        await loadComments({ force: true });
        return;
      }
      if (button.dataset.replyDelete) {
        if (!await askForConfirmation("Hapus balasan publik ini?", { label: "Hapus balasan", danger: true })) return;
        button.disabled = true;
        await store.deleteCommentReply(id);
        setCommentStatus("Balasan berhasil dihapus.", "success");
        await loadComments({ force: true });
        return;
      }

      const deleting = button.dataset.commentDelete === "true";
      if (deleting && !await askForConfirmation("Hapus komentar ini secara permanen?", { label: "Hapus permanen", danger: true })) return;
      button.disabled = true;
      if (deleting) {
        await store.deleteComment(id);
      } else {
        await store.updateCommentStatus(id, button.dataset.commentStatus);
      }
      if (await loadComments({ force: true })) {
        setCommentStatus(
          deleting ? "Komentar berhasil dihapus." : "Status komentar berhasil diperbarui.",
          "success"
        );
      }
    } catch (error) {
      setCommentStatus(error.message, "error");
      button.disabled = false;
    }
  });

  saveButton.addEventListener("click", async () => {
    if (!workingContent || !hasUnsavedChanges) return;
    setBusy(true);
    try {
      await store.savePortfolioContent(workingContent);
      hasUnsavedChanges = false;
      dashboardSnapshot = "";
      renderDashboard(true);
      updateDirtyState();
      showStatus("Perubahan berhasil disimpan dan sudah dipublikasikan.", "success");
    } catch (error) {
      showStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  });

  window.addEventListener("beforeunload", event => {
    if (!hasUnsavedChanges) return;
    event.preventDefault();
    event.returnValue = "";
  });

  document.getElementById("signOutButton").addEventListener("click", async () => {
    stopCommentPolling();
    try {
      await store.signOut();
      adminApp.hidden = true;
      accountForm.reset();
      authView.hidden = false;
      loginForm.hidden = false;
      showStatus("Anda sudah keluar dari panel admin.", "success");
    } catch (error) {
      showStatus(`Sesi lokal sudah dihapus, tetapi backend gagal mengonfirmasi logout. ${error.message}`, "error");
      adminApp.hidden = true;
      accountForm.reset();
      authView.hidden = false;
      loginForm.hidden = false;
    }
  });
});
