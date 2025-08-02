document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("authForm");
  const toggleBtn = document.getElementById("toggleModeBtn");
  const registerFields = document.getElementById("registerFields");
  const loginField = document.getElementById("loginField");
  const formTitle = document.getElementById("formTitle");

  let isRegisterMode = false;

  // ==== Parámetros de validación ====
  const PASSWORD_EXACT_LENGTH = 8;
  const USERNAME_MIN = 4;
  const USERNAME_MAX = 8;

  // ==== Expresiones regulares ====
  const reName = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\- ]+$/;                // letras, espacios y guion
  const reDNI = /^\d{7,8}$/;                                   // 7 u 8 dígitos
  const reUsername = new RegExp(`^[A-Za-z0-9._-]{${USERNAME_MIN},${USERNAME_MAX}}$`);
  const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;                 // formato de correo

  // Helpers para password
  const hasUpper = (s) => /[A-Z]/.test(s);
  const countNonLetters = (s) => (s.match(/[^A-Za-z]/g) || []).length;

  // Cambiar entre login y registro
  toggleBtn.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    registerFields.classList.toggle("d-none", !isRegisterMode);
    loginField.classList.toggle("d-none", isRegisterMode);
    formTitle.textContent = isRegisterMode ? "Registrarse" : "Iniciar Sesión";
    toggleBtn.textContent = isRegisterMode
      ? "¿Ya tenés cuenta? Iniciar sesión"
      : "¿No tenés cuenta? Registrate";
    clearValidation();
  });

  // Validación en vivo
  const inputs = form.querySelectorAll('.form-control');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.id === 'nombre' || input.id === 'apellido') {
        validatePattern(input, reName, "Solo letras, espacios y guion (-)");
      } else if (input.id === 'dni') {
        validatePattern(input, reDNI, "DNI inválido: 7 u 8 números, sin puntos");
      } else if (input.id === 'username') {
        validatePattern(input, reUsername, `Entre ${USERNAME_MIN} y ${USERNAME_MAX} caracteres. Permite letras, números, . _ -`);
      } else if (input.id === 'register-email') {
        validatePattern(input, reEmail, "Formato de correo inválido");
      } else if (input.id === 'password') {
        validatePassword(input);
      }
    });
  });

  // Submit del formulario
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearValidation();

    const password = document.getElementById("password");
    const users = JSON.parse(localStorage.getItem("executiveShopUsers")) || [];
    let valid = true;

    if (isRegisterMode) {
      const nombre = document.getElementById("nombre");
      const apellido = document.getElementById("apellido");
      const dni = document.getElementById("dni");
      const username = document.getElementById("username");
      const email = document.getElementById("register-email");

      // === Validaciones campo por campo (registro) ===
      if (!validateRequired(nombre, "Campo obligatorio") ||
          !validatePattern(nombre, reName, "Solo letras, espacios y guion (-)")) valid = false;

      if (!validateRequired(apellido, "Campo obligatorio") ||
          !validatePattern(apellido, reName, "Solo letras, espacios y guion (-)")) valid = false;

      if (!validateRequired(dni, "Campo obligatorio") ||
          !validatePattern(dni, reDNI, "DNI inválido: 7 u 8 números, sin puntos")) valid = false;

      if (!validateRequired(username, "Campo obligatorio") ||
          !validatePattern(username, reUsername, `Entre ${USERNAME_MIN} y ${USERNAME_MAX} caracteres. Permite letras, números, . _ -`)) valid = false;

      if (!validateRequired(email, "Campo obligatorio") ||
          !validatePattern(email, reEmail, "Formato de correo inválido")) valid = false;

      // Password (política exacta)
      if (!validateRequired(password, "Campo obligatorio")) valid = false;
      else {
        const pass = password.value.trim();
        let passOk = true;

        if (pass.length !== PASSWORD_EXACT_LENGTH) {
          showError(password, `Debe tener exactamente ${PASSWORD_EXACT_LENGTH} caracteres`);
          passOk = false;
        }
        if (!hasUpper(pass)) {
          showError(password, "Debe contener al menos una letra mayúscula");
          passOk = false;
        }
        if (countNonLetters(pass) < 2) {
          showError(password, "Debe contener al menos 2 caracteres que no sean letras");
          passOk = false;
        }
        if (!passOk) valid = false;
      }

      if (!valid) return;

      // Validar duplicados (email o username)
      const emailVal = email.value.trim();
      const usernameVal = username.value.trim();
      if (users.find((u) => u.email === emailVal || u.username === usernameVal)) {
        showError(email, "Correo o nombre de usuario ya registrado");
        showError(username, "");
        return;
      }

      // Crear usuario nuevo
      const newUser = {
        nombre: nombre.value.trim(),
        apellido: apellido.value.trim(),
        dni: dni.value.trim(),
        email: emailVal,
        username: usernameVal,
        password: password.value.trim(),
      };

      users.push(newUser);
      localStorage.setItem("executiveShopUsers", JSON.stringify(users));
      localStorage.setItem("executiveShopLoggedUser", JSON.stringify(newUser));
      alert("Registro exitoso. ¡Bienvenido!");
      location.href = "index.html";

    } else {
      // LOGIN
      const loginInput = document.getElementById("login-user");
      if (!validateRequired(loginInput, "Campo obligatorio")) return;
      if (!validateRequired(password, "Campo obligatorio")) return;

      const loginVal = loginInput.value.trim();
      const passVal = password.value.trim();

      const user = users.find(
        (u) =>
          (u.email === loginVal || u.username === loginVal) &&
          u.password === passVal
      );

      if (!user) {
        showError(loginInput, "Usuario o contraseña incorrectos");
        showError(password, "");
        return;
      }

      localStorage.setItem("executiveShopLoggedUser", JSON.stringify(user));
      alert("Sesión iniciada correctamente");
      location.href = "index.html";
    }
  });

  // ---------- Utilidades de validación (Bootstrap-friendly) ----------
  function validateRequired(input, message) {
    const value = input.value.trim();
    if (!value) {
      showError(input, message || "Campo obligatorio");
      return false;
    }
    showValid(input);
    return true;
  }

  function validatePattern(input, regex, message) {
    const value = input.value.trim();
    if (!regex.test(value)) {
      showError(input, message || "Formato inválido");
      return false;
    }
    showValid(input);
    return true;
  }

  function validatePassword(input) {
    const pass = input.value.trim();
    let passOk = true;

    if (pass.length !== PASSWORD_EXACT_LENGTH) {
      showError(input, `Debe tener exactamente ${PASSWORD_EXACT_LENGTH} caracteres`);
      passOk = false;
    }
    if (!hasUpper(pass)) {
      showError(input, "Debe contener al menos una letra mayúscula");
      passOk = false;
    }
    if (countNonLetters(pass) < 2) {
      showError(input, "Debe contener al menos 2 caracteres que no sean letras");
      passOk = false;
    }
    if (passOk) showValid(input);
  }

  function showValid(input) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    const fb = input.parentElement.querySelector(".invalid-feedback");
    if (fb) fb.remove();
  }

  function showError(input, message) {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
    let feedback = input.parentElement.querySelector(".invalid-feedback");
    if (!feedback) {
      feedback = document.createElement("div");
      feedback.className = "invalid-feedback";
      input.parentElement.appendChild(feedback);
    }
    feedback.innerText = message || "Campo inválido";
  }

  function clearValidation() {
    form.querySelectorAll(".form-control").forEach((input) => {
      input.classList.remove("is-valid", "is-invalid");
    });
    form.querySelectorAll(".invalid-feedback").forEach((fb) => fb.remove());
  }
});
