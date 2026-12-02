/* Shared RSVP form + Google Sheets submit.
 * MSRsvp.mount(container, { source: "shaadiflix", submitLabel, onSuccess })
 */
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let n = 0;

  function mount(root, opts) {
    opts = opts || {};
    const C = window.CONFIG;
    const p = "rv" + (++n) + "-";
    const days = C.events.map((d) => d.short);
    root.innerHTML = `
      <form class="rsvp-form" novalidate>
        <div class="rf-field"><label for="${p}name">Your name *</label>
          <input id="${p}name" name="name" required maxlength="80" autocomplete="name"></div>
        <div class="rf-field"><label for="${p}phone">Phone / WhatsApp *</label>
          <input id="${p}phone" name="phone" required maxlength="20" inputmode="tel" autocomplete="tel"></div>
        <fieldset class="rf-field"><legend>Will you join us? *</legend>
          <div class="rf-choices">
            <label class="rf-pill"><input type="radio" name="attending" value="Yes" required><span>Joyfully accept 🎉</span></label>
            <label class="rf-pill"><input type="radio" name="attending" value="No"><span>Regretfully decline</span></label>
          </div>
        </fieldset>
        <div class="rf-extra">
          <div class="rf-field"><label for="${p}guests">Guests (including you)</label>
            <div class="rf-stepper">
              <button type="button" class="rf-step" data-step="-1" aria-label="Fewer guests">−</button>
              <input id="${p}guests" name="guests" type="number" min="1" max="20" value="1">
              <button type="button" class="rf-step" data-step="1" aria-label="More guests">+</button>
            </div>
            <div class="rf-names" hidden></div></div>
          <fieldset class="rf-field"><legend>Which days?</legend>
            <div class="rf-choices">
              ${days.map((d) => `<label class="rf-pill"><input type="checkbox" name="days" value="${esc(d)}" checked><span>${esc(d)}</span></label>`).join("")}
            </div>
          </fieldset>
        </div>
        <div class="rf-field"><label for="${p}msg">Blessings / message for us</label>
          <textarea id="${p}msg" name="message" rows="3" maxlength="500"></textarea></div>
        <div class="rf-hp" aria-hidden="true"><label for="${p}web">Website</label>
          <input id="${p}web" name="website" tabindex="-1" autocomplete="off"></div>
        <button type="submit" class="rf-submit">${esc(opts.submitLabel || "Send RSVP")}</button>
        <p class="rf-status" role="status" aria-live="polite"></p>
      </form>`;

    const form = root.querySelector("form");
    const status = form.querySelector(".rf-status");
    const extra = form.querySelector(".rf-extra");
    const guests = form.querySelector('[name="guests"]');

    const namesBox = form.querySelector(".rf-names");
    const guestCount = () => Math.min(20, Math.max(1, parseInt(guests.value, 10) || 1));
    // One name row per extra guest (guest 1 is the person filling the form).
    function syncNames() {
      const want = guestCount() - 1;
      const rows = namesBox.querySelectorAll("input");
      for (let i = rows.length; i < want; i++) {
        const id = `${p}g${i + 2}`;
        const row = document.createElement("div");
        row.className = "rf-name-row";
        row.innerHTML = `<label for="${id}">Guest ${i + 2} name *</label>` +
          `<input id="${id}" name="guestName" maxlength="60" autocomplete="off">`;
        namesBox.appendChild(row);
      }
      namesBox.querySelectorAll(".rf-name-row").forEach((r, i) => { if (i >= want) r.remove(); });
      namesBox.hidden = want === 0;
    }

    form.querySelectorAll(".rf-step").forEach((b) => b.addEventListener("click", () => {
      guests.value = Math.min(20, Math.max(1, guestCount() + +b.dataset.step));
      syncNames();
    }));
    guests.addEventListener("input", syncNames);
    guests.addEventListener("change", () => { guests.value = guestCount(); syncNames(); });
    form.addEventListener("change", (e) => {
      if (e.target.name === "attending") extra.hidden = e.target.value === "No";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.className = "rf-status";
      const fd = new FormData(form);
      if (fd.get("website")) return; // bot trap
      const name = (fd.get("name") || "").trim();
      const phone = (fd.get("phone") || "").trim();
      const attending = fd.get("attending");
      const fail = (m) => { status.textContent = m; status.classList.add("err"); };
      if (!name || !phone || !attending) return fail("Please fill your name, phone and reply.");
      if (!/^[+\d][\d\s\-()]{6,19}$/.test(phone)) return fail("Please enter a valid phone number.");
      const yes = attending === "Yes";
      const extraNames = yes ? fd.getAll("guestName").map((s) => String(s).trim()) : [];
      if (extraNames.some((s) => !s)) {
        const empty = [...namesBox.querySelectorAll("input")].find((i) => !i.value.trim());
        if (empty) empty.focus();
        return fail("Please add the name of every guest.");
      }
      const body = new URLSearchParams({
        name: name.slice(0, 80), phone: phone.slice(0, 20), attending,
        guests: String(yes ? guestCount() : 0),
        guestNames: extraNames.map((s) => s.slice(0, 60)).join(", ").slice(0, 1200),
        days: yes ? fd.getAll("days").join(", ") : "",
        message: (fd.get("message") || "").trim().slice(0, 500),
        source: opts.source || ""
      });
      const btn = form.querySelector(".rf-submit");
      btn.disabled = true;
      status.textContent = "Sending…";
      try {
        if (C.rsvpEndpoint) {
          // Apps Script returns no CORS headers, so this is fire-and-forget.
          await fetch(C.rsvpEndpoint, { method: "POST", mode: "no-cors", body });
        } else {
          console.info("RSVP (test mode, no endpoint set):", Object.fromEntries(body));
        }
        form.reset(); extra.hidden = false; syncNames();
        status.textContent = yes
          ? `Thank you, ${name}! We can’t wait to celebrate with you. 🎉`
          : `Thank you, ${name}. We’ll miss you, and we’re grateful for your blessings. 🙏`;
        status.classList.add("ok");
        if (opts.onSuccess) opts.onSuccess(yes, name);
      } catch (err) {
        fail("Could not send. Please check your internet and try again.");
      } finally {
        btn.disabled = false;
      }
    });
  }

  window.MSRsvp = { mount };
})();
