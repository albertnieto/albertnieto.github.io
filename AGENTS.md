# Website project guidance

## Project and design

- This is Albert Nieto-Morales's Jekyll website, built on the Minimal Mistakes remote theme and published through GitHub Pages.
- The homepage, blog archive, and individual blog posts share the visual system in `assets/css/profile-site.css`.
- Reuse `_includes/profile-nav.html` and `_includes/profile-footer.html` for the shared site navigation and footer. Keep changes to these shared elements in one place.
- The navigation brand is the full name **Albert Nieto-Morales**. Include Profile as the link to the home identity card. On the homepage, highlight Profile at the top, then the active Experience, Education, or Research section while scrolling. On the blog archive and blog posts, highlight Blog.
- Keep section headings pinned beneath the sticky navigation while their sections scroll. Use a scroll-linked handoff: a section rises into focus, stays crisp while in view, then blurs and recedes upward as the next section enters. Provide a class-based fallback and honor reduced-motion preferences.
- Use a near-black and glacier-blue palette based on the profile portrait. Keep contrast strong in both light and dark modes.
- Keep LinkedIn first in the profile social-link row with its icon. Do not add a separate LinkedIn button or the “Explore profile” button.
- The blog archive is `_pages/year-archive.md`; future posts use `_layouts/blog-post.html`. Use the shared profile navigation, footer, typography, and publication-row styling there. Do not add a different theme or duplicate shared navigation markup.
- Do not publish sample or placeholder posts. Keep unpublished examples in `_drafts/` or `_templates/` until Albert supplies real content.
- Keep the blog free of the heading text “NOTES / EXPLAINERS / IDEAS.”
- Keep the top navigation sticky. Use the full name in its wordmark, show Experience/Education/Research as one grouped control, and keep Blog as its own control.
- The hero should not reintroduce the removed eyebrow “ENGINEER · RESEARCHER · BUILDER,” the supporting line “Working across quantum computing and AI,” the three topic badges, or the removed profile summary. Keep the role and Barcelona location together on one row, followed by social links. Do not add coordinates to the cover; its caption is “QUANTUM COMPUTING / MACHINE LEARNING / COMPUTER SCIENCE.”
- Keep the removed research statistics (publication/citation/direction counts) and closing promo (“Research meets the real world” / “Read my writing”) out of the homepage.
- Keep “Patents in progress,” but omit the removed “04 / INTELLECTUAL PROPERTY” eyebrow.
- Keep the date typography consistent with the site's Inter-based date style.
- Use local favicon assets and linked institution/company names for experience and education rows. Keep favicon circles aligned through the shared `.experience-mark` styling.
- Preserve responsive behavior, keyboard focus styling, reduced-motion support, accessible labels, and external-link `rel="noopener noreferrer"` attributes.
- Keep experience locations legible at 12px or larger, including on mobile. Show PwC and UNIR as starting in 2024; show CTIC as 2024 only. Do not add numeric section eyebrows or numeric education row markers.
- Avoid adding dependencies when existing Jekyll, CSS, HTML, and JavaScript can implement the change.

## SEO and performance

- Target branded searches for **Albert Nieto-Morales**, **Albert Nieto**, and **Albert Nieto Morales** alongside quantum computing, machine learning, AI, and post-quantum security.
- Keep visible content natural. Use page titles, descriptions, canonical metadata, and accurate Schema.org Person JSON-LD (including `alternateName`) for search discovery; do not add hidden keyword-stuffed text.
- Preserve Open Graph/Twitter metadata, sitemap behavior, `robots.txt`, and noindex settings for utility/archive pages where already configured.
- The intended search name variants are “Albert Nieto-Morales,” “Albert Nieto,” and “Albert Nieto Morales.” Keep them in accurate titles/descriptions and structured metadata without changing visible content or inserting hidden keyword text.
- Keep images sized, lazy-loaded below the fold, and locally served when practical. Keep scripts deferred and avoid unnecessary third-party runtime assets.

## Experience and education details

- PwC: combined Quantum Lead Engineer and Senior AI Engineer role; 2024–present; Washington, D.C., United States; remote.
- UNIR: researcher and MSc thesis supervisor; 2024–present; Logroño, Spain; remote.
- CTIC: Quantum Machine Learning Researcher; 2024; Gijón, Spain; remote; this is an **MSc Internship**.
- QuTech: Quantum Software Engineer; Delft, Netherlands; on-site; this is an **MSc Internship**. Put “Internship” after the organization name, not in the role title.
- Volkswagen Group Services: Software Engineer and Data Analyst; Barcelona, Spain; hybrid.
- SEAT, S.A.: Data Analyst; Sep 2017–May 2018; Martorell, Catalonia, Spain; on-site; this is a **BEng Internship**. The concise profile description is: “Introduced BI solutions for product marketing and automated actionable reporting for regular business reviews, providing data support for business planning.”
- Preserve QuTech above Volkswagen Group Services in the homepage experience list. SnapStack is not part of the current profile.
- Education entries should link to the institution website and show its favicon in the same circular style used for company marks. Current institutions include UNIR, Universitat Politècnica de Catalunya, Universitat Autònoma de Barcelona, and European Bartender School.

## Research taxonomy

- Each publication has one main category and one consistent subcategory. The main filters are Quantum Computing and Post-Quantum Security; their badges use distinct blue visual treatments.
- Current subcategories:
  - Quantum and hybrid convolutional neural networks — Quantum Computing / Quantum Machine Learning.
  - QSC — Post-Quantum Security / Quantum-Secure Construction.
  - Train load paper — Quantum Computing / Optimization.
  - VQA framework — Quantum Computing / Variational Quantum Algorithms.
  - QAES — Post-Quantum Security / Post-Quantum Cryptography.
  - Kernel survey — Quantum Computing / Quantum Kernel Methods.
  - Kernel comparison thesis — Quantum Computing / Quantum Machine Learning, with a separate **MSc Thesis** badge.
- Keep category labels and `data-category` / `data-subcategory` values aligned. Use kebab-case values for metadata and consistent title case for visible subcategory labels.

## Local workflow

- GitHub Pages publishes this site from `master`. Keep `master` updated with every website change that should go live; do not leave deployable changes only on `main`.
- The local Jekyll preview runs at `http://127.0.0.1:4000/` when requested. A change to `_config.yml` requires restarting the server.
- With the repository's configured Ruby 2.6/Bundler 2.4 environment, set `GEM_HOME`, `GEM_PATH`, `PATH`, `LANG=en_US.UTF-8`, and `LC_ALL=en_US.UTF-8` before invoking `bundle _2.4.22_ exec jekyll`.
- Run `git diff --check` before handing off changes. Do not commit or push unless Albert explicitly asks.
- `assets/files/cv.pdf` is currently a placeholder, not a current CV. Do not treat it as a source of employment or education facts.
