import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="welcome">
      <div class="welcome-copy">
        <p class="eyebrow"><span></span> YOUR CREATIVE WORKSPACE</p>
        <h1>Make room for<br />your <span>next big idea.</span></h1>
        <p class="intro">
          A calmer space to get your thoughts down, find the right words, and bring every draft to
          life.
        </p>
        <a class="primary" routerLink="/user/editor">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          Start a new draft
          <svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14m-6-6 6 6-6 6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </a>
        <div class="welcome-note">
          <span class="note-icon"
            ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
              <path
                d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"
                fill="currentColor"
              /></svg></span
          ><span>Good writing starts with a first draft.</span>
        </div>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <div class="art-glow"></div>
        <div class="art-orbit orbit-one"></div>
        <div class="art-orbit orbit-two"></div>
        <div class="paper-card">
          <div class="paper-top">
            <span class="paper-dot"></span><span class="paper-dot"></span
            ><span class="paper-dot"></span><span class="paper-label">A FRESH PAGE</span>
          </div>
          <div class="paper-lines"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="paper-highlight">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              /></svg
            ><span>Your next idea is closer than you think.</span>
          </div>
        </div>
        <div class="floating-note">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="m5 17 4.5-4.5 3 3L19 9"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M14 9h5v5"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
          ><span><strong>Ideas to words</strong><small>One step at a time</small></span>
        </div>
        <span class="spark spark-one">✳</span><span class="spark spark-two">✦</span>
      </div>
    </section>
    <section class="section-intro">
      <div>
        <p class="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
        <h2>Your writing, all in one place.</h2>
        <p>Everything you need to move from a blank page to a finished thought.</p>
      </div>
      <span class="section-badge"
        ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
        YOUR SPACE TO CREATE</span
      >
    </section>
    <section class="cards">
      <a class="card studio-card" routerLink="/user/editor">
        <span class="card-icon"
          ><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m15.7 5.3 3 3M4 20l4.8-1 10.1-10.1a2.1 2.1 0 0 0-3-3L5.8 16 4 20Z"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
        ></span>
        <span class="card-kicker">CREATE SOMETHING NEW</span>
        <h3>Writing studio</h3>
        <p>Start with a rough thought. Shape it into something clear, thoughtful, and yours.</p>
        <span class="card-link"
          >Open the studio
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14m-6-6 6 6-6 6"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
        ></span>
      </a>
      <a class="card library-card" routerLink="/user/history">
        <span class="card-icon"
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
        <span class="card-kicker">YOUR PERSONAL LIBRARY</span>
        <h3>My documents</h3>
        <p>Keep your projects close and get back into the flow whenever inspiration strikes.</p>
        <span class="card-link"
          >Browse your library
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14m-6-6 6 6-6 6"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
        ></span>
      </a>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .welcome {
        position: relative;
        display: grid;
        grid-template-columns: 1.06fr 0.94fr;
        align-items: center;
        gap: 2rem;
        min-height: 410px;
        overflow: hidden;
        padding: clamp(30px, 5vw, 58px);
        border: 1px solid #eae7fb;
        border-radius: 30px;
        background: linear-gradient(112deg, #fff 8%, #fbfaff 60%, #f2efff 100%);
        box-shadow: 0 20px 70px rgb(52 42 110 / 6%);
        animation: arrive 0.65s var(--ease-out) both;
      }
      .welcome-copy {
        position: relative;
        z-index: 2;
      }
      .eyebrow {
        display: flex;
        align-items: center;
        gap: 9px;
        margin: 0;
        color: #7563d6;
        font-size: 0.67rem;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .eyebrow > span {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #20b892;
        box-shadow: 0 0 0 4px #20b8921c;
      }
      .welcome h1 {
        margin: 19px 0 14px;
        color: #232139;
        font-size: clamp(2.5rem, 5vw, 4.45rem);
        line-height: 1.04;
        letter-spacing: -0.075em;
      }
      .welcome h1 span {
        color: #735be5;
      }
      .intro {
        max-width: 445px;
        margin: 0;
        color: #737287;
        font-size: 1rem;
        line-height: 1.75;
      }
      .primary {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin-top: 24px;
        padding: 13px 16px;
        border: 1px solid #765ee1;
        border-radius: 12px;
        color: #fff;
        background: linear-gradient(135deg, #8a72f1, #6549d5);
        box-shadow: 0 10px 24px rgb(105 76 211 / 25%);
        text-decoration: none;
        font-size: 0.85rem;
        font-weight: 700;
        transition:
          transform 0.2s var(--ease-out),
          box-shadow 0.2s var(--ease-out);
      }
      .primary svg {
        width: 17px;
        height: 17px;
      }
      .primary .arrow {
        margin-left: 7px;
        transition: transform 0.2s var(--ease-out);
      }
      .primary:hover {
        transform: translateY(-3px);
        box-shadow: 0 15px 28px rgb(105 76 211 / 34%);
      }
      .primary:hover .arrow {
        transform: translateX(3px);
      }
      .welcome-note {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 25px;
        color: #858397;
        font-size: 0.75rem;
      }
      .note-icon {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        border-radius: 9px;
        color: #755fe0;
        background: #f0edff;
      }
      .note-icon svg {
        width: 16px;
        height: 16px;
      }
      .welcome-art {
        position: relative;
        display: grid;
        place-items: center;
        min-height: 300px;
        isolation: isolate;
      }
      .art-glow {
        position: absolute;
        z-index: -1;
        width: 90%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: radial-gradient(circle, #ded7ff 0%, #ebe7ff 38%, rgb(239 236 255 / 0%) 72%);
        filter: blur(8px);
      }
      .art-orbit {
        position: absolute;
        border: 1px solid rgb(127 105 224 / 19%);
        border-radius: 50%;
        transform: rotate(-25deg);
      }
      .orbit-one {
        width: 95%;
        height: 64%;
      }
      .orbit-two {
        width: 82%;
        height: 88%;
        transform: rotate(38deg);
      }
      .paper-card {
        position: relative;
        width: min(320px, 80%);
        padding: 19px;
        border: 1px solid rgb(255 255 255 / 90%);
        border-radius: 17px;
        background: rgb(255 255 255 / 84%);
        box-shadow: 0 25px 65px rgb(55 44 117 / 14%);
        backdrop-filter: blur(16px);
        transform: rotate(-4deg);
        animation: paper-float 6s ease-in-out infinite;
      }
      .paper-top {
        display: flex;
        align-items: center;
        gap: 5px;
        padding-bottom: 15px;
        border-bottom: 1px solid #efedf7;
      }
      .paper-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #d9d4eb;
      }
      .paper-dot:first-child {
        background: #a795f4;
      }
      .paper-label {
        margin-left: auto;
        color: #aaa5bc;
        font-size: 0.54rem;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .paper-lines {
        display: grid;
        gap: 10px;
        padding: 20px 3px;
      }
      .paper-lines i {
        height: 6px;
        border-radius: 9px;
        background: linear-gradient(90deg, #e9e6f4 0%, #f2f0f8 85%, transparent 85%);
      }
      .paper-lines i:nth-child(2) {
        width: 85%;
      }
      .paper-lines i:nth-child(3) {
        width: 94%;
      }
      .paper-lines i:nth-child(4) {
        width: 72%;
      }
      .paper-lines i:nth-child(5) {
        width: 55%;
      }
      .paper-highlight {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 10px;
        border: 1px solid #ece8ff;
        border-radius: 10px;
        color: #6b5bca;
        background: #f7f5ff;
        font-size: 0.68rem;
        font-weight: 600;
      }
      .paper-highlight svg {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
      }
      .floating-note {
        position: absolute;
        right: 0;
        bottom: 15%;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 14px;
        border: 1px solid #eeeaf8;
        border-radius: 13px;
        background: #fff;
        box-shadow: 0 12px 30px rgb(47 38 99 / 12%);
        animation: note-float 5s ease-in-out infinite;
      }
      .floating-note > svg {
        width: 30px;
        height: 30px;
        padding: 6px;
        border-radius: 9px;
        color: #16a783;
        background: #e8faf3;
      }
      .floating-note strong,
      .floating-note small {
        display: block;
      }
      .floating-note strong {
        color: #36334a;
        font-size: 0.7rem;
      }
      .floating-note small {
        margin-top: 3px;
        color: #9692a5;
        font-size: 0.61rem;
      }
      .spark {
        position: absolute;
        color: #9a83ee;
      }
      .spark-one {
        top: 12%;
        right: 13%;
        font-size: 1.8rem;
        animation: rotate 18s linear infinite;
      }
      .spark-two {
        bottom: 13%;
        left: 10%;
        font-size: 1.1rem;
      }
      .section-intro {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 1rem;
        margin: 52px 0 20px;
      }
      .section-intro .eyebrow {
        font-size: 0.61rem;
      }
      .section-intro h2 {
        margin: 9px 0 5px;
        color: #27253d;
        font-size: clamp(1.35rem, 2.4vw, 1.8rem);
        letter-spacing: -0.05em;
      }
      .section-intro > div > p:last-child {
        margin: 0;
        color: #858397;
        font-size: 0.85rem;
      }
      .section-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 12px;
        border: 1px solid #eae8f3;
        border-radius: 999px;
        color: #807c93;
        background: rgb(255 255 255 / 75%);
        font-size: 0.57rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        white-space: nowrap;
      }
      .section-badge svg {
        width: 15px;
        height: 15px;
        color: #745ce0;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .card {
        position: relative;
        display: flex;
        min-height: 220px;
        flex-direction: column;
        align-items: flex-start;
        padding: 24px;
        border: 1px solid #e8e8f0;
        border-radius: 19px;
        color: inherit;
        background: rgb(255 255 255 / 88%);
        box-shadow: var(--shadow-sm);
        text-decoration: none;
        overflow: hidden;
        transition:
          transform 0.25s var(--ease-out),
          box-shadow 0.25s var(--ease-out),
          border-color 0.25s var(--ease-out);
      }
      .card::after {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 3px;
        content: '';
        opacity: 0;
        background: linear-gradient(90deg, #8a72f1, #39c8a4);
        transition: opacity 0.2s ease;
      }
      .card:hover {
        transform: translateY(-5px);
        border-color: #dcd5ff;
        box-shadow: 0 20px 48px rgb(49 39 103 / 10%);
      }
      .card:hover::after {
        opacity: 1;
      }
      .card-icon {
        display: grid;
        place-items: center;
        width: 43px;
        height: 43px;
        margin-bottom: 17px;
        border-radius: 14px;
        color: #7159dc;
        background: #f0edff;
      }
      .card-icon svg {
        width: 21px;
        height: 21px;
      }
      .library-card .card-icon {
        color: #139b84;
        background: #e8f8f3;
      }
      .card-kicker {
        color: #a09caf;
        font-size: 0.56rem;
        font-weight: 800;
        letter-spacing: 0.13em;
      }
      .card h3 {
        margin: 6px 0;
        color: #29273e;
        font-size: 1.12rem;
        letter-spacing: -0.035em;
      }
      .card p {
        max-width: 420px;
        margin: 2px 0 18px;
        color: #77768a;
        font-size: 0.82rem;
        line-height: 1.65;
      }
      .card-link {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-top: auto;
        color: #674fd1;
        font-size: 0.76rem;
        font-weight: 750;
      }
      .library-card .card-link {
        color: #138e79;
      }
      .card-link svg {
        width: 15px;
        height: 15px;
        transition: transform 0.2s var(--ease-out);
      }
      .card:hover .card-link svg {
        transform: translateX(4px);
      }
      @keyframes arrive {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes paper-float {
        50% {
          transform: translateY(-7px) rotate(-2deg);
        }
      }
      @keyframes note-float {
        50% {
          transform: translateY(-6px);
        }
      }
      @keyframes rotate {
        to {
          transform: rotate(360deg);
        }
      }
      @media (max-width: 850px) {
        .welcome {
          grid-template-columns: 1fr 0.8fr;
          padding: 32px;
        }
        .welcome-art {
          min-height: 250px;
        }
        .floating-note {
          right: -2%;
        }
      }
      @media (max-width: 650px) {
        .welcome {
          grid-template-columns: 1fr;
          padding: 28px 24px 20px;
        }
        .welcome h1 {
          font-size: clamp(2.5rem, 11vw, 3.8rem);
        }
        .welcome-art {
          min-height: 220px;
        }
        .paper-card {
          width: min(300px, 78%);
        }
        .section-intro {
          align-items: flex-start;
          flex-direction: column;
          margin-top: 38px;
        }
        .section-badge {
          display: none;
        }
        .cards {
          grid-template-columns: 1fr;
        }
        .card {
          min-height: 200px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .welcome,
        .paper-card,
        .floating-note,
        .spark-one {
          animation: none;
        }
        .primary,
        .card,
        .card-link svg {
          transition: none;
        }
        .primary:hover,
        .card:hover {
          transform: none;
        }
      }
    `,
  ],
})
export class UserHome {}
