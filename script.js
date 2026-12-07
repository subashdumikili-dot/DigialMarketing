const menuToggle = document.querySelector(".menu-toggle");
        const navigation = document.querySelector(".primary-nav");

        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            navigation.classList.toggle("open", !isOpen);
        });

        navigation.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navigation.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

        document.querySelector(".contact-form").addEventListener("submit", (event) => {
            event.preventDefault();
            const button = event.currentTarget.querySelector("button");
            button.innerHTML = "Message sent <span aria-hidden=\"true\">&#10003;</span>";
        });

        const locationSearch = document.querySelector(".location-search");
        const locationQuery = document.querySelector("#location-query");
        const locationOpenLink = document.querySelector(".location-open-link");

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