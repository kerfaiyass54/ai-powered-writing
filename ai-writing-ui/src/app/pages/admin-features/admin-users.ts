import { Component } from '@angular/core';
@Component({
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow"><span></span> PEOPLE & ACCESS</p>
      <div class="heading-row">
        <div>
          <h1>User management</h1>
          <p class="lead">
            A thoughtful view of the people and roles across your writing platform.
          </p>
        </div>
        <span class="section-icon"
          ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="9" cy="8" r="3.4" stroke="currentColor" stroke-width="1.7" />
            <path
              d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3.4 3.4 0 0 1 0 6.6M17 14a5 5 0 0 1 3.5 4.8"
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
              d="M12 3 4.5 7v5c0 4.2 3.2 7.7 7.5 9 4.3-1.3 7.5-4.8 7.5-9V7L12 3Z"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path
              d="M12 8v4m0 3h.01"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div>
          <span class="status">COMING SOON</span>
          <h2>Your user directory is getting ready.</h2>
          <p>
            Connect the user API before displaying or changing real accounts and permissions. Once
            connected, this space can support user lookup, account status, and role management.
          </p>
        </div>
        <div class="notice-foot">
          <span><i></i> Awaiting backend connection</span><span>USER DIRECTORY</span>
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
export class AdminUsers {}
