// Mobile navigation

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

    });

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });
}


// Interactive API requests

const apiButtons = document.querySelectorAll(".try-api");

apiButtons.forEach(button => {

    button.addEventListener("click", async () => {

        const url = button.dataset.url;
        const output = button.nextElementSibling;
        const originalText = button.textContent;

        if (!url || !output) return;

        button.disabled = true;
        button.textContent = "Loading...";

        output.hidden = false;
        output.textContent = "Fetching API response...";

        try {

            const response = await fetch(url);
            const data = await response.json();

            output.textContent =
                `Status: ${response.status}\n\n` +
                JSON.stringify(data, null, 2);

        } catch (error) {

            output.textContent =
                "Unable to fetch API data. Please try again.";

            console.error(error);

        } finally {

            button.disabled = false;
            button.textContent = originalText;

        }

    });

});