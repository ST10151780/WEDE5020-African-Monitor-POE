/* home.js
   - Lightbox for gallery
   - Accordion for services
   - Simple search/filter for services
   - Contact form validation -> mailto composition (simulated send)
   - Enquiry form validation + dynamic "response" calculation
   - Small utility functions
*/

document.addEventListener("DOMContentLoaded", () => {

    /* ---------------------
       LIGHTBOX (Gallery)
       --------------------- */
    const galleryImgs = document.querySelectorAll(".gallery-item img");
    if (galleryImgs.length) {
        // create lightbox elements
        const lb = document.createElement("div");
        lb.id = "lightbox";
        lb.innerHTML = `
      <div class="lb-inner">
        <button class="lb-close" aria-label="Close">&times;</button>
        <img class="lb-img" src="" alt="">
        <button class="lb-prev" aria-label="Previous">&#10094;</button>
        <button class="lb-next" aria-label="Next">&#10095;</button>
        <p class="lb-caption"></p>
      </div>`;
        document.body.appendChild(lb);

        const lightbox = document.getElementById("lightbox");
        const lbImg = lightbox.querySelector(".lb-img");
        const lbCaption = lightbox.querySelector(".lb-caption");
        const closeBtn = lightbox.querySelector(".lb-close");
        const prevBtn = lightbox.querySelector(".lb-prev");
        const nextBtn = lightbox.querySelector(".lb-next");

        let currentIndex = 0;
        const images = Array.from(galleryImgs).map(img => ({
            src: img.currentSrc || img.src,
            alt: img.alt || "",
        }));

        function openLightbox(index) {
            currentIndex = index;
            lbImg.src = images[index].src;
            lbImg.alt = images[index].alt;
            lbCaption.textContent = images[index].alt;
            lightbox.style.display = "flex";
            document.body.style.overflow = "hidden"; // prevent background scroll
        }
        function closeLightbox() {
            lightbox.style.display = "none";
            document.body.style.overflow = "";
        }
        function prevImage() {
            currentIndex = (currentIndex - 1 + images.length) % images.length;
            openLightbox(currentIndex);
        }
        function nextImage() {
            currentIndex = (currentIndex + 1) % images.length;
            openLightbox(currentIndex);
        }

        galleryImgs.forEach((img, i) => {
            img.style.cursor = "zoom-in";
            img.addEventListener("click", () => openLightbox(i));
        });

        closeBtn.addEventListener("click", closeLightbox);
        prevBtn.addEventListener("click", prevImage);
        nextBtn.addEventListener("click", nextImage);
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener("keydown", (e) => {
            if (lightbox.style.display === "flex") {
                if (e.key === "Escape") closeLightbox();
                if (e.key === "ArrowLeft") prevImage();
                if (e.key === "ArrowRight") nextImage();
            }
        });
    }

    /* ---------------------
       SERVICES ACCORDION + SEARCH
       --------------------- */
    const accordions = document.querySelectorAll(".accordion .accordion-item");
    accordions.forEach(item => {
        const btn = item.querySelector(".accordion-toggle");
        btn.addEventListener("click", () => {
            const open = item.classList.toggle("open");
            const content = item.querySelector(".accordion-content");
            if (open) {
                content.style.maxHeight = content.scrollHeight + "px";
                btn.setAttribute("aria-expanded", "true");
            } else {
                content.style.maxHeight = null;
                btn.setAttribute("aria-expanded", "false");
            }
        });
    });

    // simple search filter for services
    const serviceSearch = document.getElementById("service-search");
    if (serviceSearch) {
        serviceSearch.addEventListener("input", () => {
            const q = serviceSearch.value.toLowerCase();
            document.querySelectorAll(".service-card").forEach(card => {
                const text = card.textContent.toLowerCase();
                card.style.display = text.includes(q) ? "" : "none";
            });
        });
    }

    /* ---------------------
       CONTACT FORM: JS VALIDATION + mailto simulation
       --------------------- */
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            clearFormErrors(contactForm);

            const name = contactForm.querySelector("#name").value.trim();
            const email = contactForm.querySelector("#email").value.trim();
            const type = contactForm.querySelector("#message-type").value || "General";
            const message = contactForm.querySelector("#message").value.trim();

            const errors = [];
            if (name.length < 2) errors.push({ field: "name", msg: "Please enter your full name." });
            if (!validateEmail(email)) errors.push({ field: "email", msg: "Please enter a valid email address." });
            if (message.length < 6) errors.push({ field: "message", msg: "Please type a longer message." });

            if (errors.length) {
                showFormErrors(contactForm, errors);
                return;
            }

            // Compose email body and open user's mail client
            const recipient = "info@africanmonitor.org"; // change if needed
            const subject = encodeURIComponent(`Website Contact: ${type} - ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nType: ${type}\n\nMessage:\n${message}`);
            // open default mail client with prefilled content
            window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;

            // Optionally show a success message in-page (in case user does not have mail client)
            showInlineMessage(contactForm, "If your mail app did not open, copy this message and email to info@africanmonitor.org", "success");
            contactForm.reset();
        });
    }

    /* ---------------------
       ENQUIRY FORM: VALIDATE + DYNAMIC RESPONSE
       --------------------- */
    const enquiryForm = document.getElementById("enquiry-form");
    if (enquiryForm) {
        enquiryForm.addEventListener("submit", (e) => {
            e.preventDefault();
            clearFormErrors(enquiryForm);

            const name = enquiryForm.querySelector("#e-name").value.trim();
            const email = enquiryForm.querySelector("#e-email").value.trim();
            const option = enquiryForm.querySelector("#e-option").value;
            const details = enquiryForm.querySelector("#e-details").value.trim();

            const errors = [];
            if (name.length < 2) errors.push({ field: "e-name", msg: "Enter your name." });
            if (!validateEmail(email)) errors.push({ field: "e-email", msg: "Enter a valid email." });
            if (!option) errors.push({ field: "e-option", msg: "Select an enquiry type." });
            if (details.length < 10) errors.push({ field: "e-details", msg: "Provide more details." });

            if (errors.length) {
                showFormErrors(enquiryForm, errors);
                return;
            }

            // Simple dynamic response logic (example)
            let responseText = "";
            if (option === "volunteer") {
                responseText = `Thanks ${name}! Volunteers are accepted quarterly. We will email ${email} within 5 working days with next steps.`;
            } else if (option === "sponsor") {
                responseText = `Thanks ${name}! Sponsorship packages depend on scale � starting from R5,000. A sponsorship manager will contact ${email}.`;
            } else if (option === "tour") {
                // sample cost calc
                const participants = Math.min(Math.max(parseInt(enquiryForm.querySelector("#e-participants").value) || 1, 1), 100);
                const costEach = 150; // R150 per person sample
                responseText = `Tour enquiry received. Estimated cost for ${participants} participant(s): R${participants * costEach}. We will confirm availability via ${email}.`;
            }

            // Simulate AJAX response
            showInlineMessage(enquiryForm, responseText, "success");
            enquiryForm.reset();
        });
    }

    /* ---------------------
       UTILS
       --------------------- */
    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showFormErrors(form, errors) {
        errors.forEach(err => {
            const field = form.querySelector(`#${err.field}`);
            if (field) {
                field.classList.add("input-error");
                const wrapper = field.closest("div") || field.parentElement;
                let errEl = wrapper.querySelector(".error-msg");
                if (!errEl) {
                    errEl = document.createElement("div");
                    errEl.className = "error-msg";
                    wrapper.appendChild(errEl);
                }
                errEl.textContent = err.msg;
            }
        });
    }

    function clearFormErrors(form) {
        form.querySelectorAll(".input-error").forEach(i => i.classList.remove("input-error"));
        form.querySelectorAll(".error-msg").forEach(e => e.remove());
        form.querySelectorAll(".inline-message").forEach(m => m.remove());
    }

    function showInlineMessage(form, message, type = "info") {
        const msg = document.createElement("div");
        msg.className = `inline-message ${type}`;
        msg.textContent = message;
        form.prepend(msg);
        setTimeout(() => {
            msg.style.opacity = 0;
            setTimeout(() => msg.remove(), 600);
        }, 8000);
    }

});
// Leaflet map initialization 
const map = L.map('map').setView([-33.9206, 18.4242], 16); // Coordinates for Buchanan Square, Woodstock

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Add a marker with popup
const marker = L.marker([-33.9206, 18.4242]).addTo(map);
marker.bindPopup(`
  <b>Our Headquarters</b><br>
  2nd Floor, The Armoury,<br>
  Buchanan Square,<br>
  160 Sir Lowry Rd,<br>
  Woodstock, Cape Town,<br>
  7925
`).openPopup();

