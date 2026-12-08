const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        navigation.classList.toggle("open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}


const contactForm = document.querySelector(".contact-form");

if (contactForm) {
    const SCRIPT_URL =
        "https://script.google.com/macros/s/AKfycbxiOV0SvVnhsLtqydf6B-x1MXSerfhF9LvLePkrxKBQdsj2vTnFaMp3l9tLow8-IrvFug/exec";

    const button = contactForm.querySelector(
        'button[type="submit"]'
    );

    const status = contactForm.querySelector(".form-status");
    const requestInput = contactForm.querySelector('[name="requestId"]');
    const pageInput = contactForm.querySelector('[name="pageUrl"]');

    const iframe = document.querySelector("#contact-form-response");

    let currentRequestId = "";
    let responseTimeout;

    if (!iframe || !status || !requestInput || !pageInput) {
        console.error("Contact form setup is incomplete.");
    } else {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();

            if (contactForm.dataset.sending === "true") return;

            currentRequestId = crypto.randomUUID
                ? crypto.randomUUID()
                : "REQ_" + Date.now();

            requestInput.value = currentRequestId;
            pageInput.value = window.location.href;

            contactForm.dataset.sending = "true";
            button.disabled = true;
            button.textContent = "Sending...";
            status.textContent = "";

            contactForm.action = SCRIPT_URL;
            contactForm.method = "POST";
            contactForm.target = iframe.name;

            contactForm.submit();

            responseTimeout = window.setTimeout(() => {
                if (!currentRequestId) return;

                currentRequestId = "";
                contactForm.dataset.sending = "false";
                button.disabled = false;
                button.textContent = "Send message →";
                status.textContent =
                    "No response received after 30 seconds. Check your Google Sheet before trying again.";
            }, 30000);
        });

        window.addEventListener("message", (event) => {
            const data = event.data;

            if (
                !data ||
                data.type !== "contact-form-result" ||
                data.requestId !== currentRequestId
            ) {
                return;
            }

            window.clearTimeout(responseTimeout);
            currentRequestId = "";
            contactForm.dataset.sending = "false";
            button.disabled = false;

            if (data.ok) {
                button.textContent = "Message sent ✓";
                status.textContent =
                    "Thank you! Your message was received.";

                contactForm.reset();
            } else {
                button.textContent = "Send message →";
                status.textContent =
                    data.message || "Something went wrong. Please try again.";
            }
        });
    }
}

const locationSearch = document.querySelector(".location-search");
const locationQuery = document.querySelector("#location-query");
const locationOpenLink = document.querySelector(".location-open-link");

if (locationSearch && locationQuery && locationOpenLink) {
    locationSearch.addEventListener("submit", (event) => {
        event.preventDefault();

        const query = locationQuery.value.trim();

        if (!query) {
            locationQuery.focus();
            return;
        }

        locationOpenLink.href =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(query);

        locationOpenLink.click();
    });
}
