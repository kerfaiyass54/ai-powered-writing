import { Component } from '@angular/core';
@Component({
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow"><span></span> LIBRARY & REVIEW</p>
      <div class="heading-row">
        <div>
          <h1>Content oversight</h1>
          <p class="lead">
            A central place for the writing and ideas flowing through your platform.
          </p>
        </div>
        <span class="section-icon"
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
            /></svg
        ></span>
      </div>
      <div class="notice">
        <div class="notice-icon">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path
              d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10.5h6"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div>
          <span class="status">COMING SOON</span>
          <h2>Your content workspace is taking shape.</h2>
          <p>
            Content listings, review queues, and moderation actions can be added when the backend
            endpoints are ready. This area will bring those workflows together in one place.
          </p>
        </div>
        <div class="notice-foot">
          <span><i></i> Awaiting backend connection</span><span>CONTENT WORKSPACE</span>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        max-width: 920px;
        animation: admin-enter 0.5s var(--ease-out) both;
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
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin: 14px 0 28px;
      }
      h1 {
        margin: 0;
        color: #25233a;
        font-size: clamp(2rem, 4vw, 3.1rem);
        letter-spacing: -0.07em;
      }
      .lead {
        max-width: 600px;
        margin: 8px 0 0;
        color: #7a788d;
        font-size: 0.87rem;
        line-height: 1.7;
      }
      .section-icon {
        display: grid;
        place-items: center;
        width: 52px;
        height: 52px;
        border: 1px solid #e8e2ff;
        border-radius: 17px;
        color: #7459d8;
        background: #f4f1ff;
        box-shadow: 0 8px 20px rgb(83 62 175 / 7%);
      }
      .section-icon svg {
        width: 25px;
        height: 25px;
      }
      .notice {
        position: relative;
        display: grid;
        grid-template-columns: 52px 1fr;
        gap: 17px;
        padding: 27px;
        border: 1px solid #e8e6f0;
        border-radius: 19px;
        background: linear-gradient(120deg, #fff 15%, #fbfaff);
        box-shadow: 0 15px 40px rgb(43 37 91 / 5%);
        overflow: hidden;
      }
      .notice::before {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 3px;
        content: '';
        background: linear-gradient(90deg, #8972ef, #56c7a6);
      }
      .notice-icon {
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 16px;
        color: #7159d9;
        background: #f1eeff;
      }
      .notice-icon svg {
        width: 25px;
        height: 25px;
      }
      .status {
        display: inline-flex;
        padding: 5px 8px;
        border: 1px solid #eee8ff;
        border-radius: 999px;
        color: #8069ce;
        background: #f8f6ff;
        font-size: 0.53rem;
        font-weight: 800;
        letter-spacing: 0.12em;
      }
      .notice h2 {
        margin: 11px 0 7px;
        color: #302e43;
        font-size: 1.1rem;
        letter-spacing: -0.035em;
      }
      .notice p {
        max-width: 650px;
        margin: 0;
        color: #7e7c90;
        font-size: 0.78rem;
        line-height: 1.75;
      }
      .notice-foot {
        grid-column: 1/-1;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin: 7px -27px -27px;
        padding: 14px 27px;
        border-top: 1px solid #efedf4;
        color: #9895a7;
        font-size: 0.59rem;
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      .notice-foot span:first-child {
        display: flex;
        align-items: center;
        gap: 8px;
        letter-spacing: 0;
        font-weight: 550;
      }
      .notice-foot i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #efb55d;
        box-shadow: 0 0 0 4px #efb55d1c;
      }
      @keyframes admin-enter {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (max-width: 560px) {
        .notice {
          grid-template-columns: 1fr;
          padding: 21px;
        }
        .notice-foot {
          margin: 3px -21px -21px;
          padding: 13px 21px;
        }
        .notice-foot span:last-child {
          display: none;
        }
        .heading-row {
          align-items: flex-start;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page {
          animation: none;
        }
      }
    `,
  ],
})
export class AdminContent {}
