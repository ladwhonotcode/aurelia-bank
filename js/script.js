
/* =========================================
   AURELIA BANK
   jQuery Authentication Functionality
========================================= */

$(document).ready(function () {

    // All jQuery functionality goes inside
    // this function to ensure HTML is loaded.

    // Display an error beside an input field.
    function setError(input, error, message) {

        $(input).addClass("is-danger");
        $(error).text(message);

    }

    // Remove an error from an input field.
    function clearError(input, error) {

        $(input).removeClass("is-danger");
        $(error).text("");

    }

    // Display a general success or error message.
    function showMessage(element, message, type) {

        $(element)
            .removeClass("is-hidden is-success is-danger")
            .addClass("is-" + type)
            .text(message);

    }

    // Clear a general notification.
    function clearMessage(element) {

        $(element)
            .addClass("is-hidden")
            .removeClass("is-success is-danger")
            .text("");

    }

    $(".password-toggle").on("click", function () {

        // Get the ID of the password input.
        const target = $(this).attr("data-target");

        // Find the corresponding password field.
        const passwordInput = $("#" + target);

        // Check the current input type.
        const currentType = passwordInput.attr("type");

        // Switch between password and text.
        if (currentType === "password") {

            passwordInput.attr("type", "text");

            $(this).text("Hide");
            $(this).attr("aria-label", "Hide password");

        } else {

            passwordInput.attr("type", "password");

            $(this).text("Show");
            $(this).attr("aria-label", "Show password");

        }

    });


    $("#signupPassword").on("input", function () {

        const password = $(this).val();

        let strength = 0;

        // Check password requirements.
        if (password.length >= 8) {
            strength++;
        }

        if (/[a-z]/.test(password)) {
            strength++;
        }

        if (/[A-Z]/.test(password)) {
            strength++;
        }

        if (/[0-9]/.test(password)) {
            strength++;
        }

        if (/[^A-Za-z0-9]/.test(password)) {
            strength++;
        }

        // Update the strength bar.
        const percentage = (strength / 5) * 100;

        $("#strengthBar").css("width", percentage + "%");

        // Update the strength description.
        let message = "Not entered";

        if (password.length > 0 && strength <= 2) {
            message = "Weak";
        } else if (strength === 3) {
            message = "Fair";
        } else if (strength === 4) {
            message = "Good";
        } else if (strength === 5) {
            message = "Strong";
        }

        $("#strengthText").text(
            "Password strength: " + message
        );

    });

    $("#confirmPassword").on("input", function () {

        const password = $("#signupPassword").val();
        const confirmPassword = $(this).val();

        if (confirmPassword.length === 0) {

            clearError(
                "#confirmPassword",
                "#confirmPasswordError"
            );

        } else if (password !== confirmPassword) {

            setError(
                "#confirmPassword",
                "#confirmPasswordError",
                "Passwords do not match."
            );

        } else {

            clearError(
                "#confirmPassword",
                "#confirmPasswordError"
            );

            $("#confirmPasswordError")
                .removeClass("is-danger")
                .addClass("is-success")
                .text("Passwords match!");

        }

    });

    // Create a SHA-256 hash of a password.
    // This is for a front-end demonstration only.

    async function hashPassword(password) {

        const encodedPassword = new TextEncoder().encode(password);

        const hashBuffer = await crypto.subtle.digest(
            "SHA-256",
            encodedPassword
        );

        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }

    // Retrieve registered demonstration accounts.
    function getUsers() {

        try {

            return JSON.parse(
                localStorage.getItem("aureliaUsers")
            ) || [];

        } catch (error) {

            return [];

        }

    }

    // Save registered demonstration accounts.
    function saveUsers(users) {

        localStorage.setItem(
            "aureliaUsers",
            JSON.stringify(users)
        );

    }

    $("#signupForm").on("submit", async function (event) {

        // Prevent normal form submission.
        event.preventDefault();

        // Get input values.
        const fullName = $("#fullName").val().trim();
        const email = $("#signupEmail").val().trim();
        const username = $("#signupUsername").val().trim();
        const password = $("#signupPassword").val();
        const confirmPassword = $("#confirmPassword").val();

        // Clear previous errors.
        clearMessage("#signupMessage");

        clearError("#fullName", "#fullNameError");
        clearError("#signupEmail", "#signupEmailError");
        clearError("#signupUsername", "#signupUsernameError");
        clearError("#signupPassword", "#signupPasswordError");
        clearError("#confirmPassword", "#confirmPasswordError");

        let isValid = true;


        // Full Name Validation.
        if (fullName.length < 2) {

            setError(
                "#fullName",
                "#fullNameError",
                "Please enter your full name."
            );

            isValid = false;

        }


        // Email Validation.
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            setError(
                "#signupEmail",
                "#signupEmailError",
                "Please enter a valid email address."
            );

            isValid = false;

        }


        // Username Validation.
        const usernamePattern = /^[a-zA-Z0-9_]{4,20}$/;

        if (!usernamePattern.test(username)) {

            setError(
                "#signupUsername",
                "#signupUsernameError",
                "Username must be 4-20 characters and contain only letters, numbers, or underscores."
            );

            isValid = false;

        }


        // Password Validation.
        const passwordPattern =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

        if (!passwordPattern.test(password)) {

            setError(
                "#signupPassword",
                "#signupPasswordError",
                "Use at least 8 characters with uppercase, lowercase, a number, and a special character."
            );

            isValid = false;

        }


        // Confirm Password Validation.
        if (password !== confirmPassword || confirmPassword === "") {

            setError(
                "#confirmPassword",
                "#confirmPasswordError",
                "Passwords do not match."
            );

            isValid = false;

        }


        // Stop if validation fails.
        if (!isValid) {

            showMessage(
                "#signupMessage",
                "Please correct the highlighted fields.",
                "danger"
            );

            return;

        }


        // Check if the account already exists.
        const users = getUsers();

        const duplicate = users.some(function (user) {

            return (
                user.email.toLowerCase() === email.toLowerCase() ||
                user.username.toLowerCase() === username.toLowerCase()
            );

        });


        if (duplicate) {

            showMessage(
                "#signupMessage",
                "Email or username is already registered.",
                "danger"
            );

            return;

        }


        // Hash password before saving.
        try {

            const passwordHash = await hashPassword(password);

            // Create a new user object.
            const newUser = {

                fullName: fullName,
                email: email,
                username: username,
                passwordHash: passwordHash

            };

            // Add the account to the users array.
            users.push(newUser);

            // Save accounts to localStorage.
            saveUsers(users);

            // Show success notification.
            showMessage(
                "#signupMessage",
                "Account created successfully! Redirecting to Login...",
                "success"
            );

            // Remember that registration was successful.
            sessionStorage.setItem(
                "aureliaRegistrationMessage",
                "Your account has been created. You can now sign in."
            );

            // Redirect to Login.
            setTimeout(function () {

                window.location.href = "index.html";

            }, 1500);

        } catch (error) {

            showMessage(
                "#signupMessage",
                "Unable to complete registration. Please try again.",
                "danger"
            );

        }

    });


    $("#loginForm").on("submit", async function (event) {

        // Prevent normal form submission.
        event.preventDefault();

        // Get login values.
        const identifier = $("#loginEmail").val().trim();
        const password = $("#loginPassword").val();

        const rememberMe = $("#rememberMe").is(":checked");

        // Clear previous errors.
        clearMessage("#loginMessage");

        clearError("#loginEmail", "#loginEmailError");
        clearError("#loginPassword", "#loginPasswordError");

        let isValid = true;


        // Check Email or Username.
        if (identifier === "") {

            setError(
                "#loginEmail",
                "#loginEmailError",
                "Email or username is required."
            );

            isValid = false;

        }


        // Check Password.
        if (password === "") {

            setError(
                "#loginPassword",
                "#loginPasswordError",
                "Password is required."
            );

            isValid = false;

        }


        // Stop if fields are empty.
        if (!isValid) {

            showMessage(
                "#loginMessage",
                "Please complete all required fields.",
                "danger"
            );

            return;

        }


        try {

            // Find the registered user.
            const users = getUsers();

            const user = users.find(function (account) {

                return (
                    account.email.toLowerCase() === identifier.toLowerCase() ||
                    account.username.toLowerCase() === identifier.toLowerCase()
                );

            });


            // Hash the entered password.
            const enteredHash = await hashPassword(password);


            // Check account and password.
            if (!user || user.passwordHash !== enteredHash) {

                showMessage(
                    "#loginMessage",
                    "Invalid email, username, or password.",
                    "danger"
                );

                return;

            }


            // Handle Remember Me.
            if (rememberMe) {

                localStorage.setItem(
                    "aureliaRememberedUser",
                    identifier
                );

            } else {

                localStorage.removeItem("aureliaRememberedUser");

            }


            // Display successful login.
            showMessage(
                "#loginMessage",
                "Welcome back, " + user.fullName +
                "! Demo login successful.",
                "success"
            );


        } catch (error) {

            showMessage(
                "#loginMessage",
                "Unable to complete login. Please try again.",
                "danger"
            );

        }

    });


    // Restore the previously remembered identifier.
    const rememberedUser = localStorage.getItem(
        "aureliaRememberedUser"
    );

    if (rememberedUser) {

        $("#loginEmail").val(rememberedUser);
        $("#rememberMe").prop("checked", true);

    }

    const registrationMessage = sessionStorage.getItem(
        "aureliaRegistrationMessage"
    );

    if (registrationMessage && $("#loginForm").length) {

        showMessage(
            "#loginMessage",
            registrationMessage,
            "success"
        );

        sessionStorage.removeItem(
            "aureliaRegistrationMessage"
        );

    }

});
