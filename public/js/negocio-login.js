const form = document.getElementById("login-form");
const errorBox = document.getElementById("form-error");

if (localStorage.getItem("negocio_token")) {
  window.location.href = "/negocio/panel.html";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.style.display = "none";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const submitBtn = form.querySelector("button");
  submitBtn.disabled = true;
  submitBtn.textContent = "Ingresando...";

  try {
    const res = await fetch("/api/business-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "No se pudo iniciar sesión");

    localStorage.setItem("negocio_token", data.token);
    window.location.href = "/negocio/panel.html";
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.style.display = "block";
    submitBtn.disabled = false;
    submitBtn.textContent = "Iniciar sesión";
  }
});
