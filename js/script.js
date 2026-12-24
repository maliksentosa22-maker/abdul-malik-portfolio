document.addEventListener("DOMContentLoaded", async () => {
  let data;
  const contentNotice = document.getElementById("contentNotice");
  try {
    data = await window.portfolioStore.loadPublicContent();
  } catch (error) {
    contentNotice.textContent = `Portofolio tidak dapat dimuat dari database. ${error.message}`;
    contentNotice.dataset.state = "error";
    contentNotice.hidden = false;
    document.getElementById("portfolio").innerHTML =
      '<section><div class="container"><p class="lead">Pastikan Apache, PHP, dan MySQL aktif serta database telah disiapkan.</p></div></section>';
    return;
  }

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
  const technologyIcons = {
    html: "assets/icons/html5.svg",
    html5: "assets/icons/html5.svg",
    css: "assets/icons/css.svg",
    css3: "assets/icons/css.svg",
    javascript: "assets/icons/javascript.svg",
    js: "assets/icons/javascript.svg",
    php: "assets/icons/php.svg"
  };
  const tags = (items, showTechnologyIcons = false) => `<div class="chips">${items.map(item => {
    const icon = showTechnologyIcons ? technologyIcons[String(item).trim().toLowerCase()] : "";
    return `<span${icon ? ' class="chip-with-icon"' : ""}>${icon ? `<img class="chip-icon" src="${icon}" alt="" aria-hidden="true">` : ""}${text(item)}</span>`;
  }).join("")}</div>`;
  const navigation = [...data.navigation].filter(item => item.id !== "organization");
  if (!navigation.some(item => item.id === "experience")) {
    const organizationIndex = navigation.findIndex(item => item.id === "organization");
    navigation.splice(organizationIndex < 0 ? navigation.length : organizationIndex, 0, {
      label: "Pengalaman",
      id: "experience"
    });
  }
  if (!navigation.some(item => item.id === "comments")) {
    const contactIndex = navigation.findIndex(item => item.id === "contact");
    navigation.splice(contactIndex < 0 ? navigation.length : contactIndex, 0, {
      label: "Komentar",
      id: "comments"
    });
  }
  const externalLink = (url, label, className = "btn btn-ghost btn-sm", icon = "") => {
    const safeURL = /^https?:\/\//i.test(url) ? url : "#";
    return `<a class="${className}" href="${text(safeURL)}" target="_blank" rel="noopener noreferrer">${icon}${text(label)}</a>`;
  };
  const projectCategoriesBySkill = {
    "web development": ["web"],
    "pengembangan web": ["web"],
    "iot development": ["iot"],
    "pengembangan iot": ["iot"],
    robotics: ["robotics"],
    robotika: ["robotics"]
  };

  document.title = `${data.profile.name} | Portofolio Pribadi`;
  $('meta[name="description"]').content = data.profile.introduction;
  $("#portfolio").innerHTML = `
    <section id="home">
      <div class="container hero">
        <div class="hero-copy">
          <span class="hero-eyebrow reveal">PORTOFOLIO PRIBADI <span aria-hidden="true">/</span> TEKNOLOGI INFORMASI</span>
          <p class="availability reveal"><span aria-hidden="true"></span>${text(data.profile.availability)}</p>
          <h1 class="reveal"><span>${text(data.profile.name.split(" ")[0].toUpperCase())}</span><span class="grad-text">${text(data.profile.name.split(" ").slice(1).join(" ").toUpperCase())}</span></h1>
          <p class="roles reveal" aria-label="${text(data.profile.roles.join(", "))}">
            <span id="roleTyping" aria-hidden="true">${text(data.profile.roles[0])}</span><span class="role-caret" aria-hidden="true"></span>
          </p>
          <h2 class="hero-headline reveal">${text(data.profile.heroHeadline)}</h2>
          <p class="tag reveal">${text(data.profile.tagline)}</p>
          <p class="desc reveal">${text(data.profile.heroSubheadline)}</p>
          <div class="hero-btns">
            <a class="btn btn-primary magnetic" href="#projects">Jelajahi proyek <span aria-hidden="true">↗</span></a>
            <a class="btn btn-ghost magnetic" href="assets/cv/abdul-malik-cv.pdf" download>Unduh CV</a>
          </div>
        </div>
        <div class="profile-card-fan reveal" role="group" aria-label="Kartu profil ${text(data.profile.name)}">
          <div class="profile-globe" aria-hidden="true"></div>
          <article class="fan-card fan-card-left" aria-hidden="true">
            <img src="${text(data.profile.heroImage)}" alt="" loading="lazy" decoding="async">
          </article>
          <article class="fan-card fan-card-main photo-frame">
            <div class="profile-sphere" role="img" aria-label="Foto profil ${text(data.profile.name)}">
              <div class="profile-sphere-fallback">
                <img src="${text(data.profile.heroImage)}" alt="" fetchpriority="high" decoding="async">
              </div>
            </div>
          </article>
          <article class="fan-card fan-card-right" aria-hidden="true">
            <img src="${text(data.profile.heroImage)}" alt="" loading="lazy" decoding="async">
          </article>
          <div class="profile-platform" aria-hidden="true"></div>
          <ul class="profile-focus-strip" aria-label="Bidang fokus">
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"></path></svg>
              <span>Pengembangan<br>Web</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"></path></svg>
              <span>Sistem<br>Terbenam</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2"></circle><circle cx="5" cy="18" r="2"></circle><circle cx="19" cy="18" r="2"></circle><path d="m11 7-5 9m7-9 5 9M7 18h10"></path></svg>
              <span>IoT &amp;<br>Teknologi Cerdas</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M6 17v-5m6 5V7m6 10V4"></path><path d="m4 8 5-4 4 3 6-5"></path></svg>
              <span>Inovasi<br>Digital</span>
            </li>
          </ul>
        </div>
      </div>
      <a class="scroll-cue" href="#about"><span aria-hidden="true"></span>SCROLL TO DISCOVER</a>
    </section>

    <section id="about"><div class="container about">
      <div class="about-img reveal">
        <div class="about-photo-hanger" aria-label="${text(data.profile.aboutImageAlt)}">
          <span class="photo-string" aria-hidden="true"></span>
          <span class="photo-pin" aria-hidden="true"></span>
          <div class="about-polaroid">
            <img src="${text(data.profile.aboutImage)}" alt="${text(data.profile.aboutImageAlt)}" loading="lazy" decoding="async">
          </div>
        </div>
      </div>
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
          <img src="${text(item.image)}" alt="${text(item.imageAlt)}" loading="lazy" decoding="async">
          <div class="edu-content">
            <div class="edu-heading">
              <h3>${text(item.title)}</h3>
              ${item.details.some(detail => /universitas annuqayah/i.test(detail.value)) ? `
                <div class="edu-logo-frame">
                  <img src="assets/images/universitas-annuqayah-logo-dark.png" alt="Logo Universitas Annuqayah" loading="lazy" decoding="async">
                </div>` : ""}
            </div>
            ${item.details.map(detail => `<p><b>${text(detail.label)}:</b> ${text(detail.value)}</p>`).join("")}
          </div>
        </div></div>`).join("")}
      </div>
    </div></section>

    <section id="skills"><div class="container">
      <h2 class="reveal">KEAHLIAN <span class="grad-text">TEKNIS</span></h2>
      <p class="lead reveal">${text(data.skills.subtitle)}</p>
      <div class="grid g2">${data.skills.items.map(item => {
        const categories = projectCategoriesBySkill[String(item.title).trim().toLowerCase()] || [];
        const relatedProjects = data.projects.items
          .map((project, projectIndex) => ({ project, projectIndex }))
          .filter(({ project }) => categories.includes(project.category));
        return `
        <article class="card reveal skill-card">
          <div class="skill-visual"><img src="${text(item.image)}" alt="${text(item.imageAlt)}" loading="lazy" decoding="async"></div>
          <div class="skill-copy">
            <h3>${text(item.title)}</h3><p>${text(item.description)}</p>${tags(item.tags, true)}
            ${relatedProjects.length ? `<div class="skill-examples"><strong>Proyek terkait</strong>${relatedProjects.map(({ project, projectIndex }) => `<a href="#project-${projectIndex}" data-project-proof="${text(project.category)}">${text(project.title)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
          </div>
        </article>`;
      }).join("")}
      </div>
    </div></section>

    <section id="projects"><div class="container">
      <h2 class="reveal">PROYEK <span class="grad-text">PILIHAN</span></h2>
      <p class="lead reveal">${text(data.projects.subtitle)}</p>
      <div class="project-filters" role="group" aria-label="Filter proyek">
        ${data.projects.filters.map((filter, index) => `<button class="project-filter${index === 0 ? " active" : ""}" type="button" data-project-filter="${text(filter.value)}" aria-pressed="${index === 0}">${text(filter.label)}</button>`).join("")}
      </div>
      <div class="grid g3">${data.projects.items.map((item, index) => `
        <article id="project-${index}" class="card reveal project-card${item.featured ? " project-featured" : ""}" data-project-category="${text(item.category)}">
          ${item.images
            ? `<div class="thumb investment-thumb" role="group" aria-label="${text(item.title)}">${item.images.map(image => `<img src="${text(image.src)}" alt="${text(image.alt)}" loading="lazy" decoding="async">`).join("")}</div>`
            : `<div class="thumb project-thumb project-thumb-${index + 1}${item.imageFit === "contain" ? " project-thumb-contain" : ""}${item.imageLayout === "wide" ? " project-thumb-wide" : ""}"><img src="${text(item.image)}" alt="${text(item.imageAlt)}" loading="lazy" decoding="async"></div>`}
          <h3>${text(item.title)}</h3><p>${text(item.description)}</p>${tags(item.tags)}
          <button class="btn btn-ghost btn-sm" type="button" data-project-detail="${index}">Lihat studi kasus</button>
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

    <section id="experience"><div class="container org">
      <div class="reveal">
        <h2>ORGANISASI &amp; <span class="grad-text">KEPEMIMPINAN</span></h2>
        ${tags(data.organization.positions)}
        <h3>${text(data.organization.title)}</h3><p>${text(data.organization.description)}</p>
        <div class="values">${data.organization.values.map(value => `<span>${text(value)}</span>`).join("")}</div>
      </div>
      <div class="org-gallery reveal" aria-label="Galeri kegiatan PSHT">
        ${data.organization.photos.map((photo, index) => `<div class="org-photo ${["org-photo-main", "org-photo-top", "org-photo-bottom"][index] || ""}"><img src="${text(photo.src)}" alt="${text(photo.alt)}" loading="lazy" decoding="async"></div>`).join("")}
      </div>
    </div></section>

    <section id="interest"><div class="container">
      <h2 class="reveal">MINAT <span class="grad-text">LAINNYA</span></h2>
      <div class="interest-cloud">${data.interests.map(interest => `<span>${text(interest.title)}</span>`).join("")}</div>
      <h2 class="reveal">GALERI</h2><p class="lead reveal">Dokumentasi kegiatan, pembelajaran, dan proses berkarya.</p>
      <div class="gallery" aria-label="Galeri dokumentasi">
        <div class="gallery-viewport">
          <div class="gallery-track gallery-track-left">
            ${[...data.gallery, ...data.gallery].map((photo, index) => `
              <button class="gallery-card" type="button" data-gallery-index="${index % data.gallery.length}" aria-label="Perbesar: ${text(photo.alt)}">
                <img src="${text(photo.src)}" alt="${text(photo.alt)}" loading="lazy" decoding="async">
              </button>`).join("")}
          </div>
        </div>
        ${data.gallery.length > 4 ? `
        <div class="gallery-viewport gallery-viewport-secondary">
          <div class="gallery-track gallery-track-right">
            ${[...data.gallery.slice().reverse(), ...data.gallery.slice().reverse()].map((photo, index) => `
              <button class="gallery-card" type="button" data-gallery-index="${data.gallery.findIndex(item => item.src === photo.src)}" aria-label="Perbesar: ${text(photo.alt)}">
                <img src="${text(photo.src)}" alt="${text(photo.alt)}" loading="lazy" decoding="async">
              </button>`).join("")}
          </div>
        </div>` : ""}
      </div>
    </div></section>

    <section id="comments"><div class="container">
      <h2 class="reveal">KOMENTAR <span class="grad-text">PENGUNJUNG</span> <small id="publicCommentCount" class="comment-count" aria-label="Jumlah komentar disetujui">0</small></h2>
      <p class="lead reveal">Tinggalkan pesan atau tanggapan. Komentar akan tampil setelah ditinjau.</p>
      <div class="comments-layout">
        <form id="commentForm" class="card comment-form">
          <label for="commentName">Nama panggilan</label>
          <input id="commentName" name="name" type="text" maxlength="60" autocomplete="nickname" required>
          <label for="commentEmail">Email <span>(opsional, tidak ditampilkan; untuk membalas)</span></label>
          <input id="commentEmail" name="email" type="email" maxlength="254" autocomplete="email">
          <label for="commentMessage">Komentar</label>
          <textarea id="commentMessage" name="message" maxlength="2000" rows="5" required></textarea>
          <label class="comment-honeypot" aria-hidden="true" for="commentWebsite">Website</label>
          <input class="comment-honeypot" id="commentWebsite" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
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
      <div class="contact-layout">
        <div class="contact-links">${data.contacts.map(contact => `
          <a class="card reveal" href="${text(contactHref(contact))}"${contact.type === "email" ? "" : ' target="_blank" rel="noopener noreferrer"'}>
            <div class="contact-symbol" aria-hidden="true">${contactIcon(contact)}</div>
            <div><h3>${text(contact.label)}</h3><small>${text(contactDisplay(contact))}</small></div>
          </a>`).join("")}
        </div>
        <form id="contactForm" class="card contact-form">
          <div class="contact-form-grid">
            <div>
              <label for="contactName">Nama</label>
              <input id="contactName" name="name" type="text" maxlength="60" autocomplete="name" required>
            </div>
            <div>
              <label for="contactEmail">Email</label>
              <input id="contactEmail" name="email" type="email" autocomplete="email" required>
            </div>
          </div>
          <label for="contactMessage">Pesan</label>
          <textarea id="contactMessage" name="message" rows="5" maxlength="2000" required></textarea>
          <button class="btn btn-primary" type="submit">Kirim pesan <span aria-hidden="true">↗</span></button>
          <p id="contactFormStatus" class="comment-form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </div></section>`;

  const commentForm = $("#commentForm");
  const commentFormStatus = $("#commentFormStatus");
  const publicCommentList = $("#publicCommentList");
  const publicCommentCount = $("#publicCommentCount");
  const commentSubmitButton = $('button[type="submit"]', commentForm);
  let publicCommentSnapshot = "";
  const setCommentFormStatus = (message, type = "") => {
    commentFormStatus.textContent = message;
    commentFormStatus.className = `comment-form-status${type ? ` ${type}` : ""}`;
  };

  function renderPublicComments(comments) {
    const snapshot = JSON.stringify(comments);
    publicCommentCount.textContent = String(window.portfolioStore.getPublicCommentCount());
    if (snapshot === publicCommentSnapshot) {
      publicCommentList.setAttribute("aria-busy", "false");
      return;
    }
    publicCommentSnapshot = snapshot;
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
      const avatar = document.createElement("span");
      avatar.className = "comment-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = Array.from(comment.name.trim()).slice(0, 2).join("").toUpperCase();
      const identity = document.createElement("div");
      identity.className = "comment-identity";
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
      identity.append(heading, time);
      card.append(avatar, identity, message);
      if (comment.reply_message) {
        const reply = document.createElement("div");
        reply.className = "comment-reply";
        const replyHeading = document.createElement("strong");
        replyHeading.textContent = "Abdul Malik · Pemilik portofolio";
        const replyText = document.createElement("p");
        replyText.textContent = comment.reply_message;
        reply.append(replyHeading, replyText);
        card.append(reply);
      }
      publicCommentList.append(card);
    });
  }

  async function loadPublicComments() {
    publicCommentList.setAttribute("aria-busy", "true");
    try {
      renderPublicComments(await window.portfolioStore.loadComments());
    } catch (error) {
      publicCommentSnapshot = "";
      publicCommentList.replaceChildren();
      const failed = document.createElement("p");
      failed.className = "comment-empty comment-error";
      failed.textContent = `Komentar tidak dapat dimuat. ${error.message}`;
      publicCommentList.append(failed);
      publicCommentList.setAttribute("aria-busy", "false");
    }
  }

  loadPublicComments();

  commentForm.addEventListener("submit", async event => {
    event.preventDefault();
    commentSubmitButton.disabled = true;
    setCommentFormStatus("Mengirim komentar...");
    try {
      const result = await window.portfolioStore.submitComment(
        $("#commentName").value,
        $("#commentEmail").value,
        $("#commentMessage").value,
        $("#commentWebsite").value
      );
      commentForm.reset();
      if (result.emailNotification === "sent") {
        setCommentFormStatus(
          "Komentar terkirim dan menunggu persetujuan admin. Notifikasi email telah dikirim ke admin.",
          "comment-success"
        );
      } else if (result.emailNotification === "not_configured" || result.emailNotification === "failed") {
        const detail = result.emailNotification === "not_configured"
          ? "SMTP email admin belum dikonfigurasi."
          : "Notifikasi email admin gagal dikirim.";
        setCommentFormStatus(
          `Komentar tetap tersimpan dan menunggu moderasi. ${detail} Admin tetap dapat melihatnya di dashboard.`,
          "comment-warning"
        );
      } else {
        setCommentFormStatus("Komentar terkirim dan menunggu persetujuan admin.", "comment-success");
      }
    } catch (error) {
      setCommentFormStatus(error.message, "comment-error");
    } finally {
      commentSubmitButton.disabled = false;
    }
  });
  window.setInterval(() => {
    if (document.visibilityState === "visible") loadPublicComments();
  }, 6000);

  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      const name = $("#contactName").value.trim();
      const email = $("#contactEmail").value.trim();
      const message = $("#contactMessage").value.trim();
      const recipient = data.contacts.find(contact => contact.type === "email");
      if (!recipient) return;
      const subject = encodeURIComponent(`Pesan portofolio dari ${name}`);
      const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${message}`);
      $("#contactFormStatus").textContent = "Membuka aplikasi email...";
      $("#contactFormStatus").className = "comment-form-status comment-success";
      location.href = `mailto:${recipient.value}?subject=${subject}&body=${body}`;
    });
  }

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

  const footerInitials = data.profile.name.split(/\s+/).filter(Boolean).map(part => part.charAt(0)).slice(0, 2).join("").toUpperCase();
  $("#footer").innerHTML = `<div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="footer-brand-title" href="#home">
          <span class="footer-brand-mark" aria-hidden="true">${text(footerInitials)}</span>
          <span>${text(data.profile.name)}</span>
        </a>
        <p class="footer-tagline">${text(data.footer.tagline)}</p>
        <p class="footer-quote"><span aria-hidden="true">“</span>${text(data.footer.quote)}</p>
      </div>
      <nav class="footer-column" aria-label="Navigasi footer">
        <h5>Jelajahi</h5>
        <ul class="footer-link-list">${data.footer.links.map(id => {
        const item = id === "organization"
          ? { label: "Organisasi", id: "experience" }
          : data.navigation.find(link => link.id === id);
        return item ? `<li><a href="#${text(item.id)}">${text(item.label)}</a></li>` : "";
      }).join("")}</ul>
      </nav>
      <div class="footer-column">
        <h5>Temukan saya</h5>
        <ul id="socials" class="footer-social-list">${data.contacts.filter(contact => ["instagram", "github"].includes(contact.type)).map(contact => `<li>${externalLink(contactHref(contact), contact.label, "", contactIcon(contact))}</li>`).join("")}</ul>
      </div>
      <div class="footer-column footer-admin-column">
        <h5>Pengelolaan</h5>
        <a class="footer-admin-link" href="admin.html">
          <span class="footer-admin-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
          </span>
          <span><strong>Kelola portofolio</strong><small>Masuk ke panel admin</small></span>
          <span class="footer-admin-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
    <p class="copy">© <span id="year">${new Date().getFullYear()}</span> ${text(data.profile.name)}. Hak cipta dilindungi.</p>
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

  function contactIcon(contact) {
    const icons = {
      whatsapp: "assets/icons/whatsapp.svg",
      instagram: "assets/icons/instagram.svg",
      github: "assets/icons/github.svg"
    };
    const icon = contact.type === "email" && /@gmail\.com$/i.test(contact.value)
      ? "assets/icons/gmail.svg"
      : icons[contact.type];
    if (icon) return `<img src="${icon}" alt="" loading="lazy" decoding="async">`;
    if (contact.type === "email") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5 12 13l8-5.5M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>';
    }
    throw new Error(`Unsupported contact type: ${contact.type}`);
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

  const backToTop = $("#backToTop");
  const scrollProgress = $("#scrollProgress");
  const bottomLinks = $$(".bottom-nav a");
  const bottomSections = bottomLinks
    .map(link => ({ link, section: $(link.hash) }))
    .filter(item => item.section);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const navAnimationTimers = new WeakMap();
  let activeBottomLink = null;
  let pendingNavArrival = null;
  let previousProgress = -1;
  let pendingScrollUpdate = 0;
  const animateSection = (section, className) => {
    if (!section) return;
    section.classList.remove(className);
    void section.offsetWidth;
    const finishAnimation = event => {
      if (event.target !== section) return;
      section.classList.remove(className);
      section.removeEventListener("animationend", finishAnimation);
    };
    section.addEventListener("animationend", finishAnimation);
    section.classList.add(className);
  };
  bottomLinks.forEach(link => {
    link.addEventListener("click", event => {
      if (reducedMotion.matches) return;

      const targetSection = $(link.hash);
      const currentSection = activeBottomLink ? $(activeBottomLink.hash) : null;
      if (currentSection && currentSection !== targetSection) {
        animateSection(currentSection, "nav-section-leaving");
      }
      if (link === activeBottomLink) {
        pendingNavArrival = null;
        animateSection(targetSection, "nav-section-arriving");
      } else {
        pendingNavArrival = link;
      }

      const bounds = link.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "nav-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.setProperty("--ripple-x", `${event.detail ? event.clientX - bounds.left : bounds.width / 2}px`);
      ripple.style.setProperty("--ripple-y", `${event.detail ? event.clientY - bounds.top : bounds.height / 2}px`);
      link.querySelector(".nav-ripple")?.remove();
      link.append(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });

      link.classList.remove("is-animating");
      requestAnimationFrame(() => link.classList.add("is-animating"));
      clearTimeout(navAnimationTimers.get(link));
      navAnimationTimers.set(link, setTimeout(() => link.classList.remove("is-animating"), 700));
    });

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      link.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        const bounds = link.getBoundingClientRect();
        const strength = link.classList.contains("active") ? 2 : 3;
        link.style.setProperty("--magnet-x", `${((event.clientX - bounds.left) / bounds.width - .5) * strength}px`);
        link.style.setProperty("--magnet-y", `${((event.clientY - bounds.top) / bounds.height - .5) * strength}px`);
      });
      link.addEventListener("pointerleave", () => {
        link.style.removeProperty("--magnet-x");
        link.style.removeProperty("--magnet-y");
      });
    }
  });
  const updateScrollState = () => {
    const currentScrollY = window.scrollY;
    const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(100, Math.round(currentScrollY / scrollableHeight * 100)) : 0;
    const position = currentScrollY + Math.min(innerHeight * .35, 260);
    const activeSection = bottomSections.find(({ section }) =>
      section.offsetTop <= position && section.offsetTop + section.offsetHeight > position
    );
    const nextActiveBottomLink = activeSection?.link ?? null;

    backToTop.classList.toggle("visible", currentScrollY > 420);
    if (progress !== previousProgress) {
      scrollProgress.style.transform = `scaleX(${progress / 100})`;
      scrollProgress.setAttribute("aria-valuenow", String(progress));
      previousProgress = progress;
    }
    if (nextActiveBottomLink !== activeBottomLink) {
      activeBottomLink?.classList.remove("active");
      activeBottomLink?.removeAttribute("aria-current");
      nextActiveBottomLink?.classList.add("active");
      nextActiveBottomLink?.setAttribute("aria-current", "page");
      activeBottomLink = nextActiveBottomLink;
      if (nextActiveBottomLink === pendingNavArrival) {
        animateSection($(nextActiveBottomLink.hash), "nav-section-arriving");
        pendingNavArrival = null;
      }
    }
  };
  const scheduleScrollState = () => {
    if (pendingScrollUpdate) return;
    pendingScrollUpdate = requestAnimationFrame(() => {
      pendingScrollUpdate = 0;
      updateScrollState();
    });
  };
  addEventListener("scroll", scheduleScrollState, { passive: true });
  addEventListener("resize", scheduleScrollState, { passive: true });
  updateScrollState();

  document.addEventListener("keydown", event => {
    if (lightbox && lightbox.open) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showGalleryImage(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        showGalleryImage(1);
        return;
      }
    }
    if (event.key !== "Escape") return;
    const activeDialog = $('dialog[open]');
    if (activeDialog) {
      event.preventDefault();
      activeDialog.close();
      return;
    }
  });

  backToTop.addEventListener("click", () => {
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    scrollTo({ top: 0, behavior });
  });

  const initDigitalUniverse = () => {
    const canvas = $("#digitalUniverse");
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = matchMedia("(max-width: 620px)").matches;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let particles = [];
    let animationFrame = 0;
    let lastFrame = 0;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
    const particleCount = isMobile ? 24 : Math.min(72, Math.max(48, Math.round(innerWidth / 20)));

    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      pixelRatio = Math.min(devicePixelRatio || 1, isMobile ? 1 : 1.25);
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      particles = Array.from({ length: particleCount }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .12,
        vy: -(Math.random() * .13 + .025),
        radius: Math.random() * 1.25 + .25,
        depth: Math.random() * .9 + .1,
        alpha: Math.random() * .62 + .18,
        hue: index % 9 === 0 ? 258 : (index % 4 === 0 ? 192 : 218)
      }));
    };

    addEventListener("pointermove", event => {
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
      pointer.active = true;
    }, { passive: true });
    addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });
    addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(animationFrame);
      else if (!reducedMotion) animationFrame = requestAnimationFrame(draw);
    });

    const drawEnergyNetwork = time => {
      const t = reducedMotion ? 0 : time * .00016;
      const parallaxX = pointer.active ? (pointer.x - width * .5) * .018 : 0;
      const parallaxY = pointer.active ? (pointer.y - height * .5) * .012 : 0;

      context.save();
      context.globalCompositeOperation = "lighter";

      const streams = [
        { y: .17, amp: 34, phase: 0, color: "78, 140, 255", violet: false },
        { y: .31, amp: 48, phase: 1.8, color: "85, 215, 255", violet: false },
        { y: .48, amp: 58, phase: 3.1, color: "111, 116, 255", violet: true },
        { y: .64, amp: 72, phase: 4.5, color: "85, 215, 255", violet: false },
        { y: .76, amp: 46, phase: 2.4, color: "139, 112, 255", violet: true }
      ];

      streams.forEach((stream, streamIndex) => {
        const baseY = height * stream.y + parallaxY * (streamIndex + 1) * .12;
        const lineCount = isMobile ? 2 : 3;

        for (let line = 0; line < lineCount; line++) {
          const offset = (line - (lineCount - 1) / 2) * (isMobile ? 10 : 15);
          const segments = isMobile ? 5 : 8;
          context.beginPath();
          for (let segment = 0; segment <= segments; segment++) {
            const progress = segment / segments;
            const x = progress * width + parallaxX * (streamIndex + 1) * .1;
            const wave =
              Math.sin(progress * Math.PI * 3.1 + t * (5 + streamIndex) + stream.phase) * stream.amp +
              Math.sin(progress * Math.PI * 7.4 - t * 3 + stream.phase) * stream.amp * .25;
            const y = baseY + offset + wave;
            if (segment === 0) context.moveTo(x, y);
            else {
              const previous = (segment - .5) / segments;
              const controlX = previous * width + parallaxX * (streamIndex + 1) * .1;
              context.quadraticCurveTo(controlX, y - wave * .18, x, y);
            }
          }
          context.strokeStyle = `rgba(${stream.color}, ${stream.violet ? .24 : .32})`;
          context.lineWidth = line === Math.floor(lineCount / 2) ? 1.55 : .85;
          context.shadowBlur = line === Math.floor(lineCount / 2) ? 5 : 0;
          context.shadowColor = `rgba(${stream.color}, .48)`;
          context.stroke();
        }
      });

      const nodeCount = isMobile ? 12 : 28;
      for (let i = 0; i < nodeCount; i++) {
        const seed = i * 12.9898;
        const progress = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1;
        const lane = i % streams.length;
        const stream = streams[lane];
        const x = progress * width + Math.sin(t * 2 + i) * (isMobile ? 7 : 14) + parallaxX * .08;
        const y =
          height * stream.y +
          Math.sin(progress * Math.PI * 3.1 + t * (5 + lane) + stream.phase) * stream.amp +
          parallaxY * .12;
        const pulse = .45 + Math.sin(t * 4.5 + i * 1.7) * .55;
        const radius = (i % 7 === 0 ? 2.2 : 1.15) + Math.max(0, pulse);
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${i % 5 === 0 ? "196, 145, 255" : "126, 197, 255"}, ${.72 + pulse * .18})`;
        context.shadowBlur = i % 7 === 0 ? 6 : 0;
        context.shadowColor = i % 5 === 0 ? "#ad85ff" : "#55d7ff";
        context.fill();
      }
      context.restore();
    };

    const draw = time => {
      if (time - lastFrame < 42) {
        animationFrame = requestAnimationFrame(draw);
        return;
      }
      lastFrame = time;
      context.clearRect(0, 0, width, height);
      pointer.x += (pointer.targetX - pointer.x) * .025;
      pointer.y += (pointer.targetY - pointer.y) * .025;
      drawEnergyNetwork(time);

      for (const particle of particles) {
        if (!reducedMotion) {
          particle.x += particle.vx * particle.depth;
          particle.y += particle.vy * particle.depth;
          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 140) {
              const force = (140 - distance) / 140 * .018 * particle.depth;
              particle.x += dx * force;
              particle.y += dy * force;
            }
          }
          if (particle.y < -12) particle.y = height + 12;
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius * particle.depth, 0, Math.PI * 2);
        context.fillStyle = `hsla(${particle.hue}, 92%, 72%, ${particle.alpha * particle.depth})`;
        context.shadowBlur = particle.depth > .65 ? 3 : 0;
        context.shadowColor = `hsla(${particle.hue}, 92%, 68%, ${particle.alpha})`;
        context.fill();
      }

      context.shadowBlur = 0;
      const connectionDistance = isMobile ? 84 : 105;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < connectionDistance * connectionDistance) {
            const distance = Math.sqrt(distanceSquared);
            const opacity = (1 - distance / connectionDistance) * .18;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.strokeStyle = `rgba(103, 164, 255, ${opacity})`;
            context.lineWidth = .55;
            context.stroke();
          }
        }
      }

      if (pointer.active) {
        const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 150);
        glow.addColorStop(0, "rgba(85, 215, 255, .055)");
        glow.addColorStop(.45, "rgba(78, 140, 255, .018)");
        glow.addColorStop(1, "rgba(78, 140, 255, 0)");
        context.fillStyle = glow;
        context.fillRect(pointer.x - 150, pointer.y - 150, 300, 300);
      }

      if (!reducedMotion) animationFrame = requestAnimationFrame(draw);
    };

    resize();
    if (reducedMotion) draw(performance.now());
    else animationFrame = requestAnimationFrame(draw);
  };

  initDigitalUniverse();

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

    const profileFan = $(".profile-card-fan");
    if (profileFan) {
      const fanCards = $$(".fan-card", profileFan);
      fanCards.forEach(card => {
        card.addEventListener("click", () => {
          fanCards.forEach(otherCard => otherCard.classList.remove("is-active"));
          card.classList.add("is-active");
          card.focus({ preventScroll: true });
        });
        card.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            card.click();
          }
        });
        card.addEventListener("pointermove", event => {
          const bounds = card.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          card.classList.add("profile-electric-hover");
          if (card.classList.contains("fan-card-main")) {
            card.style.animation = "none";
            card.style.transform =
              `translate3d(${(x * 10).toFixed(2)}px, ${(y * 7 - 12).toFixed(2)}px, 42px) ` +
              `rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) scale(1.035)`;
          } else {
            card.style.animation = "none";
            const left = card.classList.contains("fan-card-left");
            card.style.transform =
              `translate3d(${left ? -30 : 30}px, ${(-12 + y * 5).toFixed(2)}px, 38px) ` +
              `rotateZ(${left ? -7 : 7}deg) rotateY(${(x * 7).toFixed(2)}deg) ` +
              `rotateX(${(-y * 5).toFixed(2)}deg) scale(1.045)`;
          }
        });
        card.addEventListener("pointerleave", () => {
          card.classList.remove("profile-electric-hover");
          card.style.animation = "";
          card.style.transform = "";
        });
      });
    }
  }

  const projectFilterButtons = $$("[data-project-filter]");
  const setProjectFilter = selectedCategory => {
    projectFilterButtons.forEach(filter => {
      const active = filter.dataset.projectFilter === selectedCategory;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach(card => {
      card.hidden = selectedCategory !== "all" && card.dataset.projectCategory !== selectedCategory;
    });
  };
  projectFilterButtons.forEach(button => button.addEventListener("click", () => {
    setProjectFilter(button.dataset.projectFilter);
  }));
  $$("[data-project-proof]").forEach(link => link.addEventListener("click", () => {
    setProjectFilter(link.dataset.projectProof);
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
  const projectDialogCaseStudy = $("#projectDialogCaseStudy");
  const projectDialogLinks = $("#projectDialogLinks");
  $$("[data-project-detail]").forEach(button => button.addEventListener("click", () => {
    const project = data.projects.items[Number(button.dataset.projectDetail)];
    if (!project) throw new Error("Project details could not be found.");
    $("#projectDialogTitle").textContent = project.title;
    $("#projectDialogDescription").textContent = project.detail || project.description;
    $("#projectDialogTags").innerHTML = project.tags.map(tag => `<span>${text(tag)}</span>`).join("");
    const caseStudySections = [
      ["role", "Peran saya"],
      ["challenge", "Tantangan"],
      ["approach", "Pendekatan"],
      ["outcome", "Hasil atau pembelajaran"]
    ].filter(([key]) => typeof project[key] === "string" && project[key].trim());
    projectDialogCaseStudy.innerHTML = caseStudySections.map(([key, label]) => `
      <div><h3>${label}</h3><p>${text(project[key])}</p></div>`).join("");
    projectDialogCaseStudy.hidden = caseStudySections.length === 0;
    const projectLinks = [
      ["demoUrl", "Buka demo"],
      ["repositoryUrl", "Lihat repositori"]
    ].filter(([key]) => typeof project[key] === "string" && /^https?:\/\//i.test(project[key]));
    projectDialogLinks.innerHTML = projectLinks.map(([key, label]) => `
      <a class="btn btn-ghost btn-sm" href="${text(project[key])}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`).join("");
    projectDialogLinks.hidden = projectLinks.length === 0;
    const screenshots = project.screenshots || [];
    projectDialogScreenshotsTitle.hidden = screenshots.length === 0;
    projectDialogGallery.hidden = screenshots.length === 0;
    projectDialogGallery.innerHTML = screenshots.map(image => `
      <button class="project-dialog-shot" type="button" aria-label="Perbesar: ${text(image.label)}">
        <img src="${text(image.src)}" alt="${text(image.alt)}" loading="lazy" decoding="async">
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
  const lightboxPrev = $("#lbPrev");
  const lightboxNext = $("#lbNext");
  let lightboxTrigger = null;
  let galleryIndex = -1;
  const openLightbox = (image, trigger = image) => {
    lightboxTrigger = trigger;
    galleryIndex = trigger && trigger.dataset && trigger.dataset.galleryIndex !== undefined
      ? Number(trigger.dataset.galleryIndex)
      : -1;
    if (!Number.isInteger(galleryIndex) || galleryIndex < 0) galleryIndex = -1;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxPrev.hidden = galleryIndex < 0;
    lightboxNext.hidden = galleryIndex < 0;
    lightbox.showModal();
    lightboxClose.focus();
  };
  $$(".gallery-card").forEach(card => {
    card.addEventListener("click", () => openLightbox($("img", card), card));
  });
  const showGalleryImage = direction => {
    if (galleryIndex < 0 || !data.gallery.length) return;
    galleryIndex = (galleryIndex + direction + data.gallery.length) % data.gallery.length;
    const photo = data.gallery[galleryIndex];
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
  };
  lightboxPrev.addEventListener("click", () => showGalleryImage(-1));
  lightboxNext.addEventListener("click", () => showGalleryImage(1));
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
