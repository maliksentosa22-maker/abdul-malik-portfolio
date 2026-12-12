document.addEventListener("DOMContentLoaded", async () => {
  const result = await window.portfolioStore.loadPublicContent(window.PORTFOLIO_DATA);
  const data = result.data;
  const contentNotice = document.getElementById("contentNotice");
  if (result.message) {
    contentNotice.textContent = result.message;
    contentNotice.hidden = false;
  }
  if (!data) throw new Error("Portfolio data failed to load.");

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
  const text = escapeHTML;
  const tags = items => `<div class="chips">${items.map(item => `<span>${text(item)}</span>`).join("")}</div>`;
  const navigation = [...data.navigation];
  if (!navigation.some(item => item.id === "comments")) {
    const contactIndex = navigation.findIndex(item => item.id === "contact");
    navigation.splice(contactIndex < 0 ? navigation.length : contactIndex, 0, {
      label: "Komentar",
      id: "comments"
    });
  }
  const externalLink = (url, label, className = "btn btn-ghost btn-sm") => {
    const safeURL = /^https?:\/\//i.test(url) ? url : "#";
    return `<a class="${className}" href="${text(safeURL)}" target="_blank" rel="noopener noreferrer">${text(label)}</a>`;
  };

  document.title = `${data.profile.name} | Portofolio Pribadi`;
  $('meta[name="description"]').content = data.profile.introduction;
  $(".logo").innerHTML = `<span>${text(data.profile.name.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase())}</span>${text(data.profile.name.toUpperCase())}`;
  $("#menu").innerHTML = navigation.map((item, index) =>
    `<li><a href="#${text(item.id)}"${index === 0 ? ' class="active"' : ""}>${text(item.label)}</a></li>`
  ).join("");

  $("#portfolio").innerHTML = `
    <section id="home">
      <div class="container hero">
        <div class="hero-copy">
          <span class="hero-eyebrow reveal">PORTOFOLIO PRIBADI <span aria-hidden="true">/</span> INFORMATION TECHNOLOGY</span>
          <p class="availability reveal"><span aria-hidden="true"></span>${text(data.profile.availability)}</p>
          <h1 class="reveal"><span>${text(data.profile.name.split(" ")[0].toUpperCase())}</span><span class="grad-text">${text(data.profile.name.split(" ").slice(1).join(" ").toUpperCase())}</span></h1>
          <p class="roles reveal" aria-label="${text(data.profile.roles.join(", "))}">
            <span id="roleTyping" aria-hidden="true">${text(data.profile.roles[0])}</span><span class="role-caret" aria-hidden="true"></span>
          </p>
          <h2 class="hero-headline reveal">${text(data.profile.heroHeadline)}</h2>
          <p class="tag reveal">${text(data.profile.tagline)}</p>
          <p class="desc reveal">${text(data.profile.heroSubheadline)}</p>
          <div class="hero-btns">
            <a class="btn btn-primary magnetic" href="#projects">Explore Projects <span aria-hidden="true">↗</span></a>
            <a class="btn btn-ghost magnetic" href="#contact">Contact Me</a>
            <a class="btn btn-ghost magnetic" href="assets/cv/abdul-malik-cv.pdf" download>Download CV</a>
          </div>
        </div>
        <div class="photo-frame reveal">
          <span class="photo-index" aria-hidden="true">01 / PROFILE</span>
          <img src="${text(data.profile.heroImage)}" alt="Foto ${text(data.profile.name)} untuk bagian pembuka" fetchpriority="high">
          <span class="photo-caption">${text(data.profile.name)} <span>— Developer &amp; Digital Innovator</span></span>
        </div>
      </div>
      <a class="scroll-cue" href="#about"><span aria-hidden="true"></span>SCROLL TO DISCOVER</a>
    </section>

    <section id="about"><div class="container about">
      <div class="about-img reveal"><img src="${text(data.profile.aboutImage)}" alt="${text(data.profile.aboutImageAlt)}"></div>
      <div class="about-content reveal">
        <span class="about-badge">Tentang Saya</span>
        <h2>PROFIL <span class="grad-text">SINGKAT</span></h2>
        <p>${text(data.profile.biography)}</p>
        <div class="info">${data.profile.facts.map(fact => `<div><b>${text(fact.label)}</b>${text(fact.value)}</div>`).join("")}</div>
        ${tags(data.profile.tags)}
      </div>
    </div></section>

    <section id="education"><div class="container">
      <h2 class="reveal">RIWAYAT <span class="grad-text">PENDIDIKAN</span></h2>
      <p class="lead reveal">${text(data.education.subtitle)}</p>
      <div class="timeline">${data.education.items.map(item => `
        <div class="tl-item card reveal"><div class="edu-row">
          <img src="${text(item.image)}" alt="${text(item.imageAlt)}">
          <div><h3>${text(item.title)}</h3>${item.details.map(detail => `<p><b>${text(detail.label)}:</b> ${text(detail.value)}</p>`).join("")}</div>
        </div></div>`).join("")}
      </div>
    </div></section>

    <section id="skills"><div class="container">
      <h2 class="reveal">KEAHLIAN <span class="grad-text">TEKNIS</span></h2>
      <p class="lead reveal">${text(data.skills.subtitle)}</p>
      <div class="grid g2">${data.skills.items.map(item => `
        <article class="card reveal skill-card">
          <div class="skill-visual"><img src="${text(item.image)}" alt="${text(item.imageAlt)}" loading="lazy"></div>
          <div class="skill-copy"><h3>${text(item.title)}</h3><p>${text(item.description)}</p>${tags(item.tags)}</div>
        </article>`).join("")}
      </div>
    </div></section>

    <section id="projects"><div class="container">
      <h2 class="reveal">PROYEK <span class="grad-text">PILIHAN</span></h2>
      <p class="lead reveal">${text(data.projects.subtitle)}</p>
      <div class="project-filters" role="group" aria-label="Filter proyek">
        ${data.projects.filters.map((filter, index) => `<button class="project-filter${index === 0 ? " active" : ""}" type="button" data-project-filter="${text(filter.value)}" aria-pressed="${index === 0}">${text(filter.label)}</button>`).join("")}
      </div>
      <div class="grid g3">${data.projects.items.map((item, index) => `
        <article class="card reveal project-card${item.featured ? " project-featured" : ""}" data-project-category="${text(item.category)}">
          ${item.images
            ? `<div class="thumb investment-thumb" role="group" aria-label="${text(item.title)}">${item.images.map(image => `<img src="${text(image.src)}" alt="${text(image.alt)}" loading="lazy">`).join("")}</div>`
            : `<div class="thumb project-thumb project-thumb-${index + 1}${item.imageFit === "contain" ? " project-thumb-contain" : ""}${item.imageLayout === "wide" ? " project-thumb-wide" : ""}"><img src="${text(item.image)}" alt="${text(item.imageAlt)}" loading="lazy"></div>`}
          <h3>${text(item.title)}</h3><p>${text(item.description)}</p>${tags(item.tags)}
          <button class="btn btn-ghost btn-sm" type="button" data-project-detail="${index}">Detail Proyek</button>
        </article>`).join("")}
      </div>
    </div></section>

    <section id="business"><div class="container">
      <h2 class="reveal">USAHA &amp; <span class="grad-text">KEWIRAUSAHAAN</span></h2>
      <p class="lead reveal">${text(data.businesses.subtitle)}</p>
      <div class="grid g2 business-grid">${data.businesses.items.map(item => `
        <article class="card reveal business-card">
          <div class="business-symbol" aria-hidden="true">${businessIcon(item.icon)}</div>
          <div class="business-copy">
            <span class="business-category">${text(item.category)}</span>
            <h3>${text(item.title)}</h3>
            <p>${text(item.description)}</p>
            ${tags(item.tags)}
            ${item.link ? externalLink(item.link.url, item.link.label) : ""}
          </div>
        </article>`).join("")}
      </div>
    </div></section>

    <section id="organization"><div class="container org">
      <div class="reveal">
        <h2>ORGANISASI &amp; <span class="grad-text">KEPEMIMPINAN</span></h2>
        ${tags(data.organization.positions)}
        <h3>${text(data.organization.title)}</h3><p>${text(data.organization.description)}</p>
        <div class="values">${data.organization.values.map(value => `<span>${text(value)}</span>`).join("")}</div>
      </div>
      <div class="org-gallery reveal" aria-label="Galeri kegiatan PSHT">
        ${data.organization.photos.map((photo, index) => `<div class="org-photo ${["org-photo-main", "org-photo-top", "org-photo-bottom"][index] || ""}"><img src="${text(photo.src)}" alt="${text(photo.alt)}" loading="lazy"></div>`).join("")}
      </div>
    </div></section>

    <section id="interest"><div class="container">
      <h2 class="reveal">MINAT <span class="grad-text">LAINNYA</span></h2>
      <div class="interest-cloud">${data.interests.map(interest => `<span>${text(interest.title)}</span>`).join("")}</div>
      <h2 class="reveal">GALERI</h2><p class="lead reveal">Dokumentasi kegiatan dan proses belajar.</p>
      <div class="gallery">${data.gallery.map(photo => `<img src="${text(photo.src)}" alt="${text(photo.alt)}" loading="lazy" tabindex="0">`).join("")}</div>
    </div></section>

    <section id="comments"><div class="container">
      <h2 class="reveal">KOMENTAR <span class="grad-text">PENGUNJUNG</span></h2>
      <p class="lead reveal">Tinggalkan pesan atau tanggapan. Komentar akan tampil setelah ditinjau.</p>
      <div class="comments-layout">
        <form id="commentForm" class="card comment-form">
          <label for="commentName">Nama panggilan</label>
          <input id="commentName" name="name" type="text" maxlength="60" autocomplete="nickname" required>
          <label for="commentMessage">Komentar</label>
          <textarea id="commentMessage" name="message" maxlength="2000" rows="5" required></textarea>
          <button class="btn btn-primary" type="submit">Kirim komentar</button>
          <p id="commentFormStatus" class="comment-form-status" role="status" aria-live="polite"></p>
        </form>
        <div id="publicCommentList" class="public-comment-list" aria-live="polite" aria-busy="true">
          <p class="comment-empty">Memuat komentar...</p>
        </div>
      </div>
    </div></section>

    <section id="contact"><div class="container contact">
      <h2 class="reveal">MARI <span class="grad-text">TERHUBUNG</span></h2>
      <p class="lead reveal">Saya terbuka untuk bertukar ide, berdiskusi, dan berkolaborasi.</p>
      <div class="grid g4">${data.contacts.map(contact => `
        <a class="card reveal" href="${text(contactHref(contact))}"${contact.type === "email" ? "" : ' target="_blank" rel="noopener noreferrer"'}>
          <div class="contact-symbol" aria-hidden="true">${contactIcon(contact.type)}</div>
          <div><h3>${text(contact.label)}</h3><small>${text(contactDisplay(contact))}</small></div>
        </a>`).join("")}
      </div>
    </div></section>`;

  const commentForm = $("#commentForm");
  const commentFormStatus = $("#commentFormStatus");
  const publicCommentList = $("#publicCommentList");
  const commentSubmitButton = $('button[type="submit"]', commentForm);
  const setCommentFormStatus = (message, type = "") => {
    commentFormStatus.textContent = message;
    commentFormStatus.className = `comment-form-status${type ? ` ${type}` : ""}`;
  };

  function renderPublicComments(comments) {
    publicCommentList.replaceChildren();
    publicCommentList.setAttribute("aria-busy", "false");
    if (!comments.length) {
      const empty = document.createElement("p");
      empty.className = "comment-empty";
      empty.textContent = "Belum ada komentar yang disetujui. Jadilah yang pertama berkomentar.";
      publicCommentList.append(empty);
      return;
    }

    comments.forEach(comment => {
      const card = document.createElement("article");
      card.className = "comment-card";
      const heading = document.createElement("h3");
      heading.textContent = comment.name;
      const time = document.createElement("time");
      const date = new Date(comment.created_at);
      time.dateTime = comment.created_at;
      time.textContent = Number.isNaN(date.getTime())
        ? comment.created_at
        : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      const message = document.createElement("p");
      message.textContent = comment.message;
      card.append(heading, time, message);
      publicCommentList.append(card);
    });
  }

  async function loadPublicComments() {
    publicCommentList.setAttribute("aria-busy", "true");
    try {
      renderPublicComments(await window.portfolioStore.loadComments());
    } catch (error) {
      publicCommentList.replaceChildren();
      const failed = document.createElement("p");
      failed.className = "comment-empty comment-error";
      failed.textContent = `Komentar tidak dapat dimuat. ${error.message}`;
      publicCommentList.append(failed);
      publicCommentList.setAttribute("aria-busy", "false");
    }
  }

  if (window.portfolioStore.isConfigured()) {
    loadPublicComments();
  } else {
    publicCommentList.setAttribute("aria-busy", "false");
    publicCommentList.querySelector(".comment-empty").textContent =
      "Komentar akan aktif setelah Supabase selesai dikonfigurasi.";
    commentSubmitButton.disabled = true;
    setCommentFormStatus("Form komentar belum aktif.", "comment-error");
  }

  commentForm.addEventListener("submit", async event => {
    event.preventDefault();
    commentSubmitButton.disabled = true;
    setCommentFormStatus("Mengirim komentar...");
    try {
      await window.portfolioStore.submitComment(
        $("#commentName").value,
        $("#commentMessage").value
      );
      commentForm.reset();
      setCommentFormStatus("Komentar terkirim dan menunggu persetujuan admin.", "comment-success");
    } catch (error) {
      setCommentFormStatus(error.message, "comment-error");
    } finally {
      commentSubmitButton.disabled = false;
    }
  });

  const roleTyping = $("#roleTyping");
  if (data.profile.roles.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let roleIndex = 0;
    let characterIndex = data.profile.roles[0].length;
    let deleting = true;
    const typeRole = () => {
      const role = data.profile.roles[roleIndex];
      characterIndex += deleting ? -1 : 1;
      roleTyping.textContent = role.slice(0, characterIndex);
      let delay = deleting ? 45 : 75;
      if (deleting && characterIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % data.profile.roles.length;
        delay = 250;
      } else if (!deleting && characterIndex === role.length) {
        deleting = true;
        delay = 1350;
      }
      setTimeout(typeRole, delay);
    };
    setTimeout(typeRole, 1600);
  }

  $("#footer").innerHTML = `<div class="container">
    <div class="top">
      <div><h4>${text(data.profile.name.toUpperCase())}</h4><p>${text(data.footer.tagline)}</p><p><i>"${text(data.footer.quote)}"</i></p></div>
      <ul>${data.footer.links.map(id => {
        const item = data.navigation.find(link => link.id === id);
        return item ? `<li><a href="#${text(item.id)}">${text(item.label)}</a></li>` : "";
      }).join("")}</ul>
      <ul id="socials">${data.contacts.filter(contact => ["instagram", "github"].includes(contact.type)).map(contact => `<li>${externalLink(contactHref(contact), contact.label, "")}</li>`).join("")}</ul>
      <ul><li><a href="admin.html">Kelola portofolio</a></li></ul>
    </div>
    <p class="copy">© <span id="year">${new Date().getFullYear()}</span> ${text(data.profile.name)}. All rights reserved.</p>
  </div>`;

  function contactHref(contact) {
    if (contact.type === "email") return `mailto:${contact.value}`;
    if (contact.type === "whatsapp") {
      const digits = contact.value.replace(/\D/g, "");
      return `https://wa.me/${digits.startsWith("0") ? `62${digits.slice(1)}` : digits}`;
    }
    if (contact.type === "instagram") return `https://www.instagram.com/${contact.value.replace(/^@/, "")}/`;
    if (contact.type === "github") return contact.url;
    return "#";
  }

  function contactDisplay(contact) {
    return contact.type === "instagram" ? `@${contact.value.replace(/^@/, "")}` : contact.value;
  }

  function contactIcon(type) {
    const icons = {
      email: '<path d="M4 7.5 12 13l8-5.5M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/>',
      whatsapp: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.5 2.4 2.1 4 4.5 4.5l1-1 2 1c-.2 1.4-1.3 2.3-2.7 2.1-3.8-.6-6.8-3.6-7.4-7.4C6.2 6.3 7.1 5.2 8.5 5l1 2-0.5 1.5Z"/>',
      instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none"/>',
      github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.7 1.4a12.8 12.8 0 0 0-6.7 0C5.8 1.2 4.6 1.6 4.6 1.6a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7a3.4 3.4 0 0 0-.9 2.6V22"/>'
    };
    if (!icons[type]) throw new Error(`Unsupported contact type: ${type}`);
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[type]}</svg>`;
  }

  function businessIcon(type) {
    const icons = {
      lpg: '<path d="M9 3h6v3H9zM8 6h8v14H8z"/><path d="M10 10h4M10 14h4"/>',
      store: '<path d="M4 10h16v10H4zM3 10l2-6h14l2 6"/><path d="M3 10a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0M9 20v-5h6v5"/>',
      clothing: '<path d="m8 4 4 2 4-2 5 4-3 4-2-1v9H8v-9l-2 1-3-4z"/><path d="m9 5 3 4 3-4"/>',
      delivery: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>'
    };
    if (!icons[type]) throw new Error(`Unsupported business type: ${type}`);
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[type]}</svg>`;
  }

  const header = $("header");
  const menu = $("#menu");
  const menuButton = $("#menuBtn");
  const backToTop = $("#backToTop");
  const scrollProgress = $("#scrollProgress");
  const links = $$("#menu a");
  const updateScrollState = () => {
    header.classList.toggle("scrolled", scrollY > 30);
    backToTop.classList.toggle("visible", scrollY > 420);
    const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(100, Math.round(scrollY / scrollableHeight * 100)) : 0;
    scrollProgress.style.transform = `scaleX(${progress / 100})`;
    scrollProgress.setAttribute("aria-valuenow", String(progress));
    const position = scrollY + 120;
    links.forEach(link => {
      const section = $(link.hash);
      link.classList.toggle("active", Boolean(section && section.offsetTop <= position && section.offsetTop + section.offsetHeight > position));
    });
  };
  addEventListener("scroll", updateScrollState, { passive: true });
  addEventListener("resize", updateScrollState, { passive: true });
  updateScrollState();

  menuButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
  links.forEach(link => link.addEventListener("click", () => {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const activeDialog = $('dialog[open]');
    if (activeDialog) {
      event.preventDefault();
      activeDialog.close();
      return;
    }
    if (menu.classList.contains("open")) {
      menu.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.focus();
    }
  });

  backToTop.addEventListener("click", () => {
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    scrollTo({ top: 0, behavior });
  });

  const projectCards = $$("#projects [data-project-category]");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    projectCards.forEach(card => {
      card.addEventListener("pointermove", event => {
        const bounds = card.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width;
        const vertical = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty("--tilt-x", `${((0.5 - vertical) * 4).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${((horizontal - 0.5) * 4).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });

    $$(".magnetic").forEach(button => {
      button.addEventListener("pointermove", event => {
        const bounds = button.getBoundingClientRect();
        const x = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
        const y = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
        button.style.setProperty("--magnetic-x", `${(x * 7).toFixed(2)}px`);
        button.style.setProperty("--magnetic-y", `${(y * 5).toFixed(2)}px`);
      });
      button.addEventListener("pointerleave", () => {
        button.style.setProperty("--magnetic-x", "0px");
        button.style.setProperty("--magnetic-y", "0px");
      });
    });

    const hero = $("#home");
    hero.addEventListener("pointermove", event => {
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
      hero.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
    });
  }

  $$("[data-project-filter]").forEach(button => button.addEventListener("click", () => {
    const selectedCategory = button.dataset.projectFilter;
    $$("[data-project-filter]").forEach(filter => {
      const active = filter === button;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach(card => {
      card.hidden = selectedCategory !== "all" && card.dataset.projectCategory !== selectedCategory;
    });
  }));

  $$(".hero-copy, .grid, .timeline").forEach(group => {
    $$(".reveal", group).forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${Math.min(index * 90, 360)}ms`);
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    }), { threshold: .12 });
    $$(".reveal").forEach(element => observer.observe(element));
  } else {
    $$(".reveal").forEach(element => element.classList.add("show"));
  }

  const projectDialog = $("#projectDialog");
  const projectDialogGallery = $("#projectDialogGallery");
  const projectDialogScreenshotsTitle = $("#projectDialogScreenshotsTitle");
  $$("[data-project-detail]").forEach(button => button.addEventListener("click", () => {
    const project = data.projects.items[Number(button.dataset.projectDetail)];
    if (!project) throw new Error("Project details could not be found.");
    $("#projectDialogTitle").textContent = project.title;
    $("#projectDialogDescription").textContent = project.detail || project.description;
    $("#projectDialogTags").innerHTML = project.tags.map(tag => `<span>${text(tag)}</span>`).join("");
    const screenshots = project.screenshots || [];
    projectDialogScreenshotsTitle.hidden = screenshots.length === 0;
    projectDialogGallery.hidden = screenshots.length === 0;
    projectDialogGallery.innerHTML = screenshots.map(image => `
      <button class="project-dialog-shot" type="button" aria-label="Perbesar: ${text(image.label)}">
        <img src="${text(image.src)}" alt="${text(image.alt)}" loading="lazy">
        <span>${text(image.label)}</span>
      </button>`).join("");
    projectDialog.showModal();
  }));
  projectDialog.addEventListener("click", event => {
    if (event.target === projectDialog) projectDialog.close();
  });

  const lightbox = $("#lb");
  const lightboxImage = $("img", lightbox);
  const lightboxClose = $("#lbClose");
  let lightboxTrigger = null;
  const openLightbox = (image, trigger = image) => {
    lightboxTrigger = trigger;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
    lightboxClose.focus();
  };
  $$(".gallery img").forEach(image => {
    image.addEventListener("click", () => openLightbox(image, image));
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image, image);
      }
    });
  });
  projectDialogGallery.addEventListener("click", event => {
    const trigger = event.target.closest(".project-dialog-shot");
    if (trigger) openLightbox($("img", trigger), trigger);
  });
  lightboxClose.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    if (lightboxTrigger && lightboxTrigger.isConnected) lightboxTrigger.focus();
    lightboxTrigger = null;
  });
});
