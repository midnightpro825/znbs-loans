// ========================================
// ZNBS - AUTHENTICATION JAVASCRIPT
// ========================================

// ===== DOM ELEMENTS =====
const pinInputs = document.querySelectorAll('.pin-input');
const phoneInput = document.getElementById('phoneInput');
const errorMsg = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const successMsg = document.getElementById('successMessage');
const successText = document.getElementById('successText');
const loginBtn = document.getElementById('loginBtn');
const loginText = document.getElementById('loginText');

// ===== PIN INPUT HANDLING =====
if (pinInputs.length > 0) {
    pinInputs.forEach((input, index) => {
        // On input - move to next field
        input.addEventListener('input', function(e) {
            // Only allow digits
            this.value = this.value.replace(/\D/g, '');
            
            if (this.value.length === 1 && index < 3) {
                pinInputs[index + 1].focus();
            }
            
            // Log PIN for debugging
            updatePinDebug();
        });

        // On backspace - move to previous field
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value === '' && index > 0) {
                pinInputs[index - 1].focus();
            }
            if (e.key === 'Enter') {
                document.getElementById('loginForm').dispatchEvent(new Event('submit'));
            }
        });

        // Prevent non-numeric input
        input.addEventListener('keypress', function(e) {
            if (!/^\d$/.test(e.key)) {
                e.preventDefault();
            }
        });

        // Focus on load
        if (index === 0) {
            input.focus();
        }
    });
}

// Debug function
function updatePinDebug() {
    let pin = '';
    pinInputs.forEach(input => pin += input.value);
    console.log('Current PIN:', pin);
}

// ===== GET PIN FUNCTION =====
function getPin() {
    let pin = '';
    pinInputs.forEach(input => pin += input.value);
    return pin;
}

// ===== SHOW/HIDE MESSAGES =====
function showError(message) {
    if (errorText) errorText.textContent = message;
    if (errorMsg) errorMsg.classList.add('show');
    if (successMsg) successMsg.classList.remove('show');
}

function showSuccess(message) {
    if (successText) successText.textContent = message;
    if (successMsg) successMsg.classList.add('show');
    if (errorMsg) errorMsg.classList.remove('show');
}

function hideMessages() {
    if (errorMsg) errorMsg.classList.remove('show');
    if (successMsg) successMsg.classList.remove('show');
}

// ===== LOGIN HANDLER =====
async function handleLogin(event) {
    event.preventDefault();
    hideMessages();

    // Get phone number
    let phone = phoneInput.value.trim();
    
    // Format phone - remove spaces and add +260 if needed
    phone = phone.replace(/\s/g, '');
    if (phone && !phone.startsWith('+')) {
        phone = '+260' + phone;
    }

    // Get PIN
    const pin = getPin();

    console.log('Phone:', phone);
    console.log('PIN:', pin);

    if (!phone || phone.length < 8) {
        showError('Please enter a valid phone number');
        return;
    }

    if (pin.length !== 4) {
        showError('Please enter your 4-digit PIN');
        return;
    }

    // Show loading state
    loginBtn.disabled = true;
    loginText.innerHTML = '<span class="spinner"></span> Logging in...';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: phone, pin: pin })
        });

        const result = await response.json();
        console.log('Login response:', result);

        if (result.success) {
            // Save token and user data
            localStorage.setItem('znbs_token', result.data.token);
            localStorage.setItem('znbs_user', JSON.stringify(result.data.user));
            
            showSuccess('Login successful! Redirecting...');
            
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1500);
        } else {
            showError(result.message || 'Invalid phone number or PIN');
            loginBtn.disabled = false;
            loginText.textContent = 'Sign In';
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('Network error. Please check if the server is running.');
        loginBtn.disabled = false;
        loginText.textContent = 'Sign In';
    }
}

// ===== REGISTER HANDLER =====
async function handleRegister(event) {
    event.preventDefault();
    
    const full_name = document.getElementById('regFullName').value.trim();
    let phone = document.getElementById('regPhone').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pin = document.getElementById('regPin').value.trim();

    if (!full_name || !phone || !pin) {
        alert('Please fill in all required fields');
        return;
    }

    phone = phone.replace(/\s/g, '');
    if (!phone.startsWith('+')) {
        phone = '+260' + phone;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
        alert('PIN must be exactly 4 digits');
        return;
    }

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ full_name, phone, email, pin })
        });

        const result = await response.json();

        if (result.success) {
            alert('Registration successful! Please login with your phone number and PIN.');
            const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
            if (modal) modal.hide();
            document.getElementById('registerForm').reset();
            phoneInput.value = phone.replace('+260', '');
            // Clear PIN fields
            pinInputs.forEach(input => input.value = '');
            pinInputs[0].focus();
        } else {
            alert(result.message || 'Registration failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// ===== SHOW REGISTER MODAL =====
function showRegister() {
    const modal = new bootstrap.Modal(document.getElementById('registerModal'));
    modal.show();
}

// ===== CHECK IF ALREADY LOGGED IN =====
const token = localStorage.getItem('znbs_token');
if (token) {
    fetch('/api/auth/verify', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            window.location.href = '/dashboard';
        } else {
            localStorage.removeItem('znbs_token');
            localStorage.removeItem('znbs_user');
        }
    })
    .catch(() => {
        localStorage.removeItem('znbs_token');
        localStorage.removeItem('znbs_user');
    });
}

console.log('🏦 ZNBS Login Page Loaded');
console.log('📱 Test Phone: 971234567');
console.log('🔑 Test PIN: 1234');
console.log('💡 Open console (F12) to see debug logs');
console.log('📞 WhatsApp: +260765921176');