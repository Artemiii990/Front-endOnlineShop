document.addEventListener("DOMContentLoaded", async () => {

    let cart = [];
    let total = 0;
    let token = localStorage.getItem("token");

    // ========================
    // КОРЗИНА
    // ========================

    function addToCart(name, price) {
        cart.push({ name, price });
        total = cart.reduce((sum, item) => sum + item.price, 0); // считаем заново
        updateCart();
    }

    function updateCart() {
        const cartCount = document.getElementById("cartCount");
        const totalPrice = document.getElementById("totalPrice");
        const cartItems = document.getElementById("cartItems");

        if (!cartCount || !totalPrice || !cartItems) return;

        cartCount.innerText = cart.length;
        totalPrice.innerText = total;

        cartItems.innerHTML = "";
        cart.forEach(item => {
            const div = document.createElement("div");
            div.classList.add("cart-item");
            div.innerText = `${item.name} - ${item.price} ₴`;
            cartItems.appendChild(div);
        });
    }

    function toggleCart() {
        document.getElementById("cartModal")?.classList.toggle("active");
    }

    function closeCart() {
        document.getElementById("cartModal")?.classList.remove("active");
    }


    // Кнопка "Оформить заказ" в корзине
    document.getElementById("btnCheckout")?.addEventListener("click", () => {
        document.getElementById("checkoutModal")?.classList.remove("d-none");
    });

// Закрытие модального окна
    document.getElementById("closeCheckout")?.addEventListener("click", () => {
        document.getElementById("checkoutModal")?.classList.add("d-none");
    });

// Отправка формы заказа
    document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
        e.preventDefault();

        const city = document.getElementById("city").value;
        const address = document.getElementById("address").value;
        const payment = document.getElementById("payment").value;

        if (!city || !address || !payment) {
            alert("Заполните все поля!");
            return;
        }

        // Пример: здесь можно отправить данные на сервер
        console.log("Заказ оформлен:", { city, address, payment, cart });

        alert("Спасибо за заказ!");

        // Очистка корзины
        cart = [];
        total = 0;
        updateCart();

        // Закрываем модальные окна
        document.getElementById("checkoutModal")?.classList.add("d-none");
        document.getElementById("cartModal")?.classList.remove("active");
    });


    // делаем глобальными для onclick в HTML
    window.addToCart = addToCart;
    window.toggleCart = toggleCart;

    document.getElementById("back")?.addEventListener("click", closeCart);

    // ========================
    // ЛОГИН / ПОЛЬЗОВАТЕЛЬ
    // ========================

    const loginButton = document.getElementById("btnLogin");

    function setLoggedInUI() {
        if (!loginButton) return;

        loginButton.innerHTML = "👤"; // иконка
        loginButton.removeEventListener("click", openLoginCard);

        loginButton.addEventListener("click", () => {
            if (confirm("Выйти из аккаунта?")) {
                token = null;
                localStorage.removeItem("token");
                loginButton.innerHTML = "Войти";
                loginButton.addEventListener("click", openLoginCard);
            }
        });
    }

    if (token) {
        setLoggedInUI();
        await getProduct();
    }

    if (loginButton) {
        loginButton.addEventListener("click", openLoginCard);
    }

    function openLoginCard() {
        if (document.getElementById("loginOverlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "loginOverlay";

        const card = document.createElement("div");
        card.id = "loginCard";
        card.innerHTML = `
            <h2>Вход</h2>
            <input type="email" placeholder="Email" id="loginEmail" />
            <input type="password" placeholder="Пароль" id="loginPassword" />
            <button id="submitLogin">Войти</button>
        `;

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });

        document.getElementById("submitLogin").addEventListener("click", async () => {
            const email = document.getElementById("loginEmail").value;
            const password = document.getElementById("loginPassword").value;
            await loginRequest(email, password);
        });
    }

    async function loginRequest(email, password) {
        try {
            const response = await fetch("https://localhost:44311/api/Auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.token) {
                    token = data.token;
                    localStorage.setItem("token", token);
                }
                alert("Вход успешен!");
                document.getElementById("loginOverlay")?.remove();
                setLoggedInUI();
                await getProduct();
            } else {
                alert("Неверный логин или пароль");
            }
        } catch (err) {
            console.log(err);
        }
    }

    // ========================
    // РЕГИСТРАЦИЯ
    // ========================

    const registerButton = document.getElementById("btnRegister");

    if (registerButton) {
        registerButton.addEventListener("click", openRegisterCard);
    }

    function openRegisterCard() {
        if (document.getElementById("registerOverlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "registerOverlay";

        const card = document.createElement("div");
        card.id = "registerCard";
        card.innerHTML = `
            <h2>Регистрация</h2>
            <input type="email" placeholder="Email" id="regEmail" />
            <input type="password" placeholder="Пароль" id="regPassword" />
            <button id="submitRegister">Зарегистрироваться</button>
        `;

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });

        document.getElementById("submitRegister").addEventListener("click", async () => {
            const email = document.getElementById("regEmail").value;
            const password = document.getElementById("regPassword").value;
            await registerRequest(email, password);
        });
    }

    async function registerRequest(email, password) {
        try {
            const response = await fetch("https://localhost:44311/api/Auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (response.ok) {
                alert("Регистрация успешна!");
                document.getElementById("registerOverlay")?.remove();
            } else {
                const errorData = await response.json();
                console.log(errorData);
                alert("Ошибка регистрации");
            }
        } catch (err) {
            console.log(err);
        }
    }

    // ========================
    // Admin Panel
    // ========================


    const adminButton = document.getElementById("btnAdmin");
    const adminPanel = document.getElementById("adminPanel");
    const adminDataDiv = document.getElementById("adminData");

    adminButton.addEventListener("click", async () => {
        if (!token) {
            alert("Сначала войдите!");
            return;
        }

        try {
            const res = await fetch("https://localhost:44311/api/Auth/admin-data", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                // adminPanel.style.display = "block";
                // adminDataDiv.innerText = data.message;
                window.location.href = "adminPanel.html";
            } else {
                alert("У вас нет доступа к админ-панели!");
            }

        } catch (err) {
            console.log(err);
        }
    });


    // ========================
    // API ТОВАРОВ
    // ========================

    async function getProduct() {
        if (!token) return;

        try {
            const res = await fetch("https://localhost:44311/api/Products", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();

                const container = document.querySelector(".container");
                container.innerHTML = "";

                data.forEach(product => {
                    const div = document.createElement("div");
                    div.classList.add("product");
                    div.innerHTML = `
                        <img src="${product.imageUrl}" />
                        <h3>${product.name}</h3>
                        <div class="price">${product.price} ₴</div>
                        <button class="add-btn" onclick="addToCart('${product.name}', ${product.price})">В корзину</button>
                    `;
                    container.appendChild(div);
                });
            }
        } catch (err) {
            console.log(err);
        }
    }

});
