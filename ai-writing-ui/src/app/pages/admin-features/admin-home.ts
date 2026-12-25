import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page">
      <p class="eyebrow"><span></span> OVERVIEW</p>
      <div class="heading-row">
        <div>
          <h1>Good things start here.</h1>
          <p class="lead">
            A clear view of your platform workspace and the tools that keep it moving.
          </p>
        </div>
        <span class="date-pill"
          ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect
              x="3.5"
              y="5"
              width="17"
              height="15.5"
              rx="2"
              stroke="currentColor"
              stroke-width="1.6"
            />
            <path
              d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
          Admin workspace</span
        >
      </div>
      <div class="welcome-banner">
        <div class="banner-copy">
          <span class="banner-kicker">YOUR CONTROL ROOM</span>
          <h2>Built to keep your<br /><span>creative platform in flow.</span></h2>
          <p>
            Explore the management areas below. Connect the services when you’re ready to bring them
            online.
          </p>
        </div>
        <div class="banner-art" aria-hidden="true">
          <div class="banner-orbit"></div>
          <div class="banner-center">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3 4.5 7v5c0 4.2 3.2 7.7 7.5 9 4.3-1.3 7.5-4.8 7.5-9V7L12 3Z"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <span class="banner-star star-a">✦</span><span class="banner-star star-b">✳</span>
        </div>
      </div>
      <div class="section-title">
        <div>
          <p class="eyebrow">PLATFORM AREAS</p>
          <h2>Everything in its place.</h2>
        </div>
        <span>3 workspaces</span>
      </div>
      <div class="stats">
        <a class="area-card users" routerLink="/admin/users"
          ><span class="area-icon"
            ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="9" cy="8" r="3.4" stroke="currentColor" stroke-width="1.7" />
              <path
                d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3.4 3.4 0 0 1 0 6.6M17 14a5 5 0 0 1 3.5 4.8"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
              /></svg></span
          ><span class="area-label">PEOPLE & ACCESS</span>
          <h3>User management</h3>
          <p>Review the user area and prepare account administration.</p>
          <span class="area-link"
            >Manage users
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              /></svg></span
        ></a>
        <a class="area-card content" routerLink="/admin/content"
          ><span class="area-icon"
            ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 3.8h8l4 4v12.4H6a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linejoin="round"
              />
              <path
                d="M14 4v4h4M8 12h8M8 16h6"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
              /></svg></span
          ><span class="area-label">LIBRARY & REVIEW</span>
          <h3>Content oversight</h3>
          <p>Visit the content workspace for review and moderation tools.</p>
          <span class="area-link"
            >Open content
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              /></svg></span
        ></a>
        <a class="area-card components" routerLink="/components"
          ><span class="area-icon"
            ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="3.5"
                y="3.5"
                width="7"
                height="7"
                rx="1.7"
                stroke="currentColor"
                stroke-width="1.7"
              />
              <rect
                x="13.5"
                y="3.5"
                width="7"
                height="7"
                rx="1.7"
                stroke="currentColor"
                stroke-width="1.7"
              />
              <rect
                x="3.5"
                y="13.5"
                width="7"
                height="7"
                rx="1.7"
                stroke="currentColor"
                stroke-width="1.7"
              />
              <rect
                x="13.5"
                y="13.5"
                width="7"
                height="7"
                rx="1.7"
                stroke="currentColor"
                stroke-width="1.7"
              /></svg></span
          ><span class="area-label">DESIGN SYSTEM</span>
          <h3>Component library</h3>
          <p>Explore reusable interface components and interactive previews.</p>
          <span class="area-link"
            >Explore components
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              /></svg></span
        ></a>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        animation: admin-page 0.55s var(--ease-out) both;
      }
      .eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        color: #745ddd;
        font-size: 0.62rem;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .eyebrow > span {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #20b48e;
        box-shadow: 0 0 0 4px #20b48e20;
      }
      .heading-row {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        margin: 13px 0 27px;
      }
      h1 {
        margin: 0;
        color: #25233a;
        font-size: clamp(2rem, 4vw, 3.15rem);
        letter-spacing: -0.07em;
      }
      .lead {
        max-width: 620px;
        margin: 8px 0 0;
        color: #7a788d;
        font-size: 0.87rem;
        line-height: 1.65;
      }
      .date-pill {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
        padding: 9px 12px;
        border: 1px solid #e8e6f0;
        border-radius: 999px;
        color: #77758a;
        background: #fff;
        font-size: 0.67rem;
        font-weight: 650;
        white-space: nowrap;
      }
      .date-pill svg {
        width: 15px;
        height: 15px;
        color: #7862d7;
      }
      .welcome-banner {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 220px;
        overflow: hidden;
        padding: 32px 38px;
        border: 1px solid #e8e2ff;
        border-radius: 21px;
        background: linear-gradient(110deg, #f6f3ff 0%, #fbfaff 53%, #efebff 100%);
        box-shadow: 0 14px 40px rgb(52 42 110 / 5%);
      }
      .banner-copy {
        position: relative;
        z-index: 1;
        max-width: 520px;
      }
      .banner-kicker {
        color: #8978d4;
        font-size: 0.56rem;
        font-weight: 800;
        letter-spacing: 0.15em;
      }
      .banner-copy h2 {
        margin: 8px 0;
        color: #29263f;
        font-size: clamp(1.45rem, 3vw, 2.1rem);
        line-height: 1.2;
        letter-spacing: -0.055em;
      }
      .banner-copy h2 span {
        color: #765dde;
      }
      .banner-copy p {
        max-width: 450px;
        margin: 0;
        color: #7e7b90;
        font-size: 0.78rem;
        line-height: 1.7;
      }
      .banner-art {
        position: absolute;
        top: 50%;
        right: 9%;
        display: grid;
        place-items: center;
        width: 165px;
        height: 165px;
        transform: translateY(-50%);
      }
      .banner-orbit {
        position: absolute;
        inset: 0;
        border: 1px solid rgb(128 106 222 / 25%);
        border-radius: 50%;
        box-shadow:
          0 0 0 15px rgb(128 106 222 / 5%),
          0 0 0 30px rgb(128 106 222 / 4%);
      }
      .banner-center {
        display: grid;
        place-items: center;
        width: 78px;
        height: 78px;
        border: 1px solid white;
        border-radius: 26px;
        color: #fff;
        background: linear-gradient(145deg, #9c83f2, #6a52d8);
        box-shadow: 0 15px 32px rgb(90 67 193 / 28%);
        transform: rotate(-8deg);
      }
      .banner-center svg {
        width: 38px;
        height: 38px;
      }
      .banner-star {
        position: absolute;
        color: #9e87ed;
      }
      .star-a {
        top: 9px;
        right: 9px;
        font-size: 1.3rem;
      }
      .star-b {
        bottom: 8px;
        left: 8px;
        font-size: 1.05rem;
      }
      .section-title {
        display: flex;
        align-items: end;
        justify-content: space-between;
        margin: 38px 0 16px;
      }
      .section-title .eyebrow {
        font-size: 0.57rem;
      }
      .section-title h2 {
        margin: 7px 0 0;
        color: #302d45;
        font-size: 1.3rem;
        letter-spacing: -0.045em;
      }
      .section-title > span {
        color: #89869a;
        font-size: 0.68rem;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .area-card {
        position: relative;
        display: flex;
        min-height: 205px;
        flex-direction: column;
        align-items: flex-start;
        padding: 21px;
        border: 1px solid #e8e7ef;
        border-radius: 17px;
        color: inherit;
        background: #fff;
        box-shadow: 0 7px 22px rgb(37 34 79 / 4%);
        text-decoration: none;
        overflow: hidden;
        transition:
          transform 0.23s var(--ease-out),
          box-shadow 0.23s var(--ease-out),
          border-color 0.23s var(--ease-out);
      }
      .area-card::before {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 3px;
        content: '';
        opacity: 0;
        background: linear-gradient(90deg, #8b72ed, #32c6a0);
        transition: opacity 0.2s ease;
      }
      .area-card:hover {
        transform: translateY(-4px);
        border-color: #dad4f8;
        box-shadow: 0 16px 38px rgb(42 35 89 / 9%);
      }
      .area-card:hover::before {
        opacity: 1;
      }
      .area-icon {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        margin-bottom: 14px;
        border-radius: 13px;
        color: #7259d7;
        background: #f1eeff;
      }
      .area-icon svg {
        width: 20px;
        height: 20px;
      }
      .content .area-icon {
        color: #129a82;
        background: #e8f8f2;
      }
      .components .area-icon {
        color: #d27843;
        background: #fff3e9;
      }
      .area-label {
        color: #a09caf;
        font-size: 0.53rem;
        font-weight: 800;
        letter-spacing: 0.12em;
      }
      .area-card h3 {
        margin: 5px 0 0;
        color: #302e43;
        font-size: 0.95rem;
        letter-spacing: -0.02em;
      }
      .area-card p {
        margin: 7px 0 14px;
        color: #818095;
        font-size: 0.72rem;
        line-height: 1.55;
      }
      .area-link {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        margin-top: auto;
        color: #674fd1;
        font-size: 0.69rem;
        font-weight: 750;
      }
      .content .area-link {
        color: #128b77;
      }
      .area-link svg {
        width: 14px;
        height: 14px;
        transition: transform 0.2s var(--ease-out);
      }
      .area-card:hover .area-link svg {
        transform: translateX(4px);
      }
      @keyframes admin-page {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (max-width: 850px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .components {
          grid-column: 1/-1;
        }
        .banner-art {
          right: 4%;
        }
      }
      @media (max-width: 600px) {
        .heading-row {
          align-items: flex-start;
          flex-direction: column;
        }
        .date-pill {
          margin: 0;
        }
        .welcome-banner {
          min-height: 240px;
          padding: 25px;
        }
        .banner-art {
          right: -15px;
          opacity: 0.5;
        }
        .banner-copy {
          max-width: 88%;
        }
        .stats {
          grid-template-columns: 1fr;
        }
        .components {
          grid-column: auto;
        }
        .area-card {
          min-height: 185px;
        }
        .section-title > span {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page {
          animation: none;
        }
        .area-card,
        .area-link svg {
          transition: none;
        }
        .area-card:hover {
          transform: none;
        }
      }
    `,
  ],
})
export class AdminHome {}
