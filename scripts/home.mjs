// Homepage composition shares the existing profile, research, and publication records.
// These geometric line icons are conceptual symbols, never scientific results.
export function engineeringIcon(id) {
  const paths = {
    cfd: '<path d="M4 10h12c9 0 6 10 16 10h4M4 20h9c8 0 8 10 19 10h4M4 30h7M29 6l5 4-5 4"/>',
    fem: '<path d="M6 7h27v26H6zM6 7l27 26M6 20h27M20 7v26M6 33L33 7"/><circle cx="20" cy="20" r="2"/>',
    experiments: '<path d="M15 5h10M17 5v12L8 31q-2 4 3 4h18q5 0 3-4l-9-14V5M12 26h16"/><path d="m15 21 3 3 6-6"/>',
    civil: '<path d="M4 16h32M7 16v17M33 16v17M4 33h32M12 16l8-9 8 9M12 23h16M16 23v10M25 23v10"/>',
    transport: '<path d="M8 6v28M16 6v28M24 6v28M32 6v28M5 12h14M21 28h14"/><path d="m12 9-4 3 4 3m16 10 4 3-4 3"/>',
    data: '<circle cx="9" cy="9" r="3"/><circle cx="31" cy="9" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="9" cy="31" r="3"/><circle cx="31" cy="31" r="3"/><path d="m11 11 7 7m4 4 7 7m0-18-7 7m-4 4-7 7"/>',
    postharvest: '<path d="M6 18 20 7l14 11v16H6zM15 34V23h10v11M20 7v8"/>'
  };
  return `<svg class="engineering-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id] || paths.data}</svg>`;
}

export function homePage({site, profile, research, verified, projects, gallery, news, t, local, esc, link, geometry, award, project, media}) {
  const areas = site.homeResearchAreas.map(id => research.find(r => r.id === id)).filter(Boolean);
  const selected = site.homePublicationIds.map(id => verified.find(p => p.id === id && p.authorship === 'first')).filter(Boolean);
  const publicProjects = projects.filter(p => p.featured && p.approved && p.confidentiality === 'public').slice(0, 3);
  const publicMedia = gallery.filter(m => m.featured && m.approved).slice(0, 3);
  const publicNews = news.filter(n => n.approved && n.date).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 3);
  const lastSpace = profile.name.lastIndexOf(' ');
  return `
    <section class="hero identity-hero" aria-labelledby="identity-title">
      <div class="hero-copy">
        <p class="eyebrow hero-eyebrow">${esc(t.heroEyebrow)}</p>
        <h1 class="hero-title" id="identity-title" lang="en" dir="ltr"><span>${esc(profile.name.slice(0,lastSpace))}</span> <span>${esc(profile.name.slice(lastSpace+1))}</span></h1>
        <p class="professional-subtitle">${esc(t.professionalSubtitle)}</p>
        <ul class="specializations" aria-label="${esc(t.specializationsLabel)}">${t.specializations.map(s=>`<li><bdi>${esc(s)}</bdi></li>`).join('')}</ul>
        <p class="affiliation"><span>${esc(local(profile.role))}</span><span>${esc(local(profile.affiliation))}</span></p>
        <p class="hero-description">${esc(local(profile.intro))}</p>
        <div class="actions hero-actions">${link('research',t.nav[2],'button')}${link('publications',t.nav[3],'button button-outline')}${link('cv',t.nav[7],'text-link cv-link')}</div>
      </div>
      <div class="hero-art">
        ${geometry()}
        <div class="portrait">
          ${site.profileImage ? `<img src="${esc(site.profileImage)}" alt="${esc(profile.name)}" width="340" height="400">` : `<span class="monogram" role="img" aria-label="${esc(t.monogram)}">AP<span class="monogram-dot">.</span></span>`}
          <div class="portrait-label"><span>AP / 01</span><span>ENGINEERING<br>& RESEARCH</span></div>
        </div>
        <p class="graphic-note">${esc(t.decorative)}</p>
      </div>
      <p class="brand-statement">${esc(t.heroA)} <span>${esc(t.heroB)}</span></p>
    </section>

    <section class="section expertise-section" id="expertise" aria-labelledby="expertise-title">
      <div class="section-head">
        <div><p class="eyebrow">01 / ${esc(t.expertiseLabel)}</p><h2 id="expertise-title">${esc(t.expertiseTitle)}</h2></div>
        <p class="section-deck">${esc(t.expertiseIntro)}</p>
      </div>
      <div class="expertise-grid">${areas.map((r,i)=>`
        <article class="expertise-card" data-expertise="${r.id}">
          <div class="expertise-card-top">${engineeringIcon(r.id)}<span class="number">0${i+1}</span></div>
          <h3>${esc(local(r.title))}</h3><p>${esc(local(r.summary))}</p>
        </article>`).join('')}
      </div>
      <div class="section-end">${link('research',t.readResearch,'text-link')}</div>
    </section>

    <section class="section selected-section" aria-labelledby="selected-title">
      <div class="section-head"><div><p class="eyebrow">02 / ${esc(t.nav[3])}</p><h2 id="selected-title">${esc(t.selected)}</h2><p>${esc(t.selectedIntro)}</p></div>${link('publications',t.allPubs,'text-link')}</div>
      <div class="selected-grid">${selected.map(p=>`
        <article class="selected-card" data-featured-publication="${p.id}">
          <div class="selected-meta"><span class="first-author-tag">${esc(t.firstAuthorLabel)}</span><span class="number">${p.year}</span></div>
          <h3 lang="en" dir="ltr"><a href="${p.doi?'https://doi.org/'+esc(p.doi):esc(p.publisherUrl)}">${esc(p.title)}</a></h3>
          <p class="selected-summary">${esc(local(p.summary))}</p>
          <div class="selected-footer"><p lang="en" dir="ltr">${esc(p.journal)}</p><a class="doi-link" href="https://doi.org/${esc(p.doi)}" aria-label="${esc(t.doi+': '+p.title)}">${esc(t.doi)} <span aria-hidden="true">↗</span></a></div>
        </article>`).join('')}
      </div>
    </section>

    ${publicProjects.length ? `<section class="section featured-projects" aria-labelledby="projects-title"><div class="section-head"><h2 id="projects-title">${esc(t.featuredProjects)}</h2>${link('projects',t.nav[4],'text-link')}</div><div class="featured-project-grid">${publicProjects.map(project).join('')}</div></section>` : ''}
    ${publicMedia.length ? `<section class="section featured-media" aria-labelledby="media-title"><div class="section-head"><h2 id="media-title">${esc(t.featuredMedia)}</h2>${link('gallery',t.nav[5],'text-link')}</div><div class="gallery-grid">${publicMedia.map(media).join('')}</div></section>` : ''}

    <section class="section recognition-section" aria-labelledby="recognition-title">
      <div class="section-head"><div><p class="eyebrow">03 / ${esc(t.recognition)}</p><h2 id="recognition-title">${esc(t.recognitionTitle)}</h2></div>${link('awards',t.nav[6],'text-link')}</div>
      ${award()}
    </section>
    ${publicNews.length ? `<section class="section" aria-labelledby="news-title"><h2 id="news-title">${esc(t.milestonesTitle)}</h2><ol class="timeline">${publicNews.map(n=>`<li><time datetime="${esc(n.date)}">${esc(n.date)}</time><a href="${esc(n.url)}">${esc(local(n.title))} ↗</a></li>`).join('')}</ol></section>` : ''}
    <section class="contact-band compact-contact"><div><p class="eyebrow">${esc(t.nav[8])}</p><h2>${esc(t.contactTitle)}</h2><p>${esc(t.contactBody)}</p></div>${link('contact',t.contactAction,'button button-outline')}</section>
  `.replace(/[\t ]+$/gm, '');
}
