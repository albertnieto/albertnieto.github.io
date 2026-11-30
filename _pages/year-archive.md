---
title: "Blog"
description: "Technical writing by Albert Nieto-Morales on quantum computing, machine learning, post-quantum security, and software engineering."
excerpt: "Articles and practical notes on quantum computing, machine learning, AI, and software engineering."
permalink: /posts/
layout: single
author_profile: false
---

<main class="profile-site profile-blog">
  {% include profile-nav.html %}

  <header class="blog-header">
    <h1 class="blog-title">Blog<span>.</span></h1>
    <p class="blog-description">Articles and practical notes on quantum computing, machine learning, post-quantum security, and software engineering.</p>
  </header>

  <section class="profile-section blog-section" aria-labelledby="blog-list-heading">
    <div class="section-heading">
      <div><p class="eyebrow">THE LATEST</p><h2 id="blog-list-heading">Writing</h2></div>
      <p>Research ideas, implementation details, and lessons from building with emerging technologies.</p>
    </div>

    <div class="blog-list">
      {% if site.posts.size > 0 %}
        {% for post in site.posts %}
          <article class="publication-item blog-post-card">
            <div class="publication-year">{{ post.date | date: "%Y" }}</div>
            <div>
              {% if post.categories.size > 0 %}
                <div class="publication-categories">
                  {% for category in post.categories %}<span class="publication-category">{{ category | replace: "-", " " | capitalize }}</span>{% endfor %}
                </div>
              {% endif %}
              <h3><a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h3>
              <p>{{ post.excerpt | strip_html | normalize_whitespace | truncate: 220 }}</p>
              <p class="blog-meta">{{ post.date | date: "%B %-d, %Y" }}{% if post.read_time %} · {{ post.content | number_of_words | divided_by: 200 | at_least: 1 }} min read{% endif %}</p>
            </div>
            <a class="blog-post-open" href="{{ post.url | relative_url }}" aria-label="Read {{ post.title | escape }}">↗</a>
          </article>
        {% endfor %}
      {% else %}
        <div class="blog-empty">
          <p class="eyebrow">COMING SOON</p>
          <h3>New writing is on the way.</h3>
          <p>I’m preparing articles on quantum computing, machine learning, post-quantum security, and research engineering.</p>
        </div>
      {% endif %}
    </div>
  </section>

  {% include profile-footer.html %}
</main>
<script src="{{ '/assets/js/profile-site.js' | relative_url }}?v={{ site.time | date: '%Y%m%d%H%M%S' }}" defer></script>
