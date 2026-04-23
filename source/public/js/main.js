// Main JavaScript for frontend
const API_URL = '/api';

// Auth state
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProducts();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('login-btn')?.addEventListener('click', showLoginModal);
    document.getElementById('register-btn')?.addEventListener('click', showRegisterModal);
    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('close-modal')?.addEventListener('click', closeTopUpModal);
    document.getElementById('topup-form')?.addEventListener('submit', processTopUp);
}

// Check authentication
async function checkAuth() {
    if (authToken) {
        try {
            // Verify token by getting user profile
            const response = await fetch(`${API_URL}/users/profile`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            if (response.ok) {
                const user = await response.json();
                currentUser = user;
                updateUIForLoggedInUser(user);
            } else {
                logout();
            }
        } catch (err) {
            console.error('Auth check failed:', err);
            logout();
        }
    }
}

// Update UI for logged in user
function updateUIForLoggedInUser(user) {
    document.getElementById('auth-buttons').classList.add('hidden');
    document.getElementById('user-menu').classList.remove('hidden');
    document.getElementById('username-display').textContent = user.username;
    document.getElementById('balance-display').textContent = `$${user.balance}`;
    document.getElementById('history').classList.remove('hidden');
    
    loadTransactionHistory();
}

// Load products
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        
        const productsList = document.getElementById('products-list');
        productsList.innerHTML = products.map(product => `
            <div class="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                <div class="p-6">
                    <h3 class="text-xl font-bold text-white mb-2">${product.game_name}</h3>
                    <p class="text-gray-400 mb-4">${product.item_name}</p>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-green-400">$${product.price}</span>
                        ${currentUser ? 
                            `<button onclick="showTopUpModal(${product.id}, '${product.game_name}', ${product.price})" 
                                     class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                                Top Up
                            </button>` :
                            `<button onclick="showLoginModal()" 
                                     class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
                                Login to Top Up
                            </button>`
                        }
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Load products error:', err);
        showNotification('Failed to load products', 'error');
    }
}

// Load transaction history
async function loadTransactionHistory() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_URL}/transactions`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        const transactions = data.transactions;
        
        const historyList = document.getElementById('history-list');
        if (transactions.length === 0) {
            historyList.innerHTML = '<tr><td colspan="5" class="text-center text-gray-400 py-4">No transactions yet</td></tr>';
            return;
        }
        
        historyList.innerHTML = transactions.map(transaction => `
            <tr class="hover:bg-gray-700">
                <td class="px-6 py-4 text-sm text-gray-300">${transaction.transaction_id}</td>
                <td class="px-6 py-4 text-sm text-gray-300">${transaction.game_name} - ${transaction.item_name}</td>
                <td class="px-6 py-4 text-sm text-green-400">$${transaction.amount}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs rounded-full 
                        ${transaction.payment_status === 'completed' ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}">
                        ${transaction.payment_status}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-300">${new Date(transaction.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Load history error:', err);
    }
}

// Show top up modal
function showTopUpModal(productId, gameName, price) {
    if (!currentUser) {
        showLoginModal();
        return;
    }
    
    document.getElementById('product-id').value = productId;
    document.getElementById('amount-display').value = `$${price}`;
    document.getElementById('topup-modal').classList.remove('hidden');
    document.getElementById('topup-modal').classList.add('flex');
    
    // Set modal title
    document.querySelector('#topup-modal h3').textContent = `Top Up ${gameName}`;
}

// Process top up
async function processTopUp(e) {
    e.preventDefault();
    
    const productId = document.getElementById('product-id').value;
    const gameId = document.getElementById('game-id').value;
    const serverId = document.getElementById('server-id').value;
    
    if (!gameId) {
        showNotification('Please enter Game ID', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId: parseInt(productId),
                customerData: {
                    userId: gameId,
                    serverId: serverId || null
                }
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification('Top up successful!', 'success');
            closeTopUpModal();
            loadTransactionHistory();
            
            // Refresh balance
            const userResponse = await fetch(`${API_URL}/users/profile`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const user = await userResponse.json();
            updateUIForLoggedInUser(user);
        } else {
            showNotification(result.error || 'Top up failed', 'error');
        }
    } catch (err) {
        console.error('Top up error:', err);
        showNotification('Network error', 'error');
    }
}

// Close modal
function closeTopUpModal() {
    document.getElementById('topup-modal').classList.add('hidden');
    document.getElementById('topup-modal').classList.remove('flex');
    document.getElementById('game-id').value = '';
    document.getElementById('server-id').value = '';
}

// Show login modal (simplified for demo)
function showLoginModal() {
    const email = prompt('Email:');
    const password = prompt('Password:');
    
    if (email && password) {
        login(email, password);
    }
}

// Show register modal
function showRegisterModal() {
    const username = prompt('Username:');
    const email = prompt('Email:');
    const password = prompt('Password (min 8 chars, with uppercase, lowercase, number, special char):');
    
    if (username && email && password) {
        register(username, email, password);
    }
}

// Login function
async function login(username, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            currentUser = data.user;
            updateUIForLoggedInUser(currentUser);
            showNotification('Login successful!', 'success');
        } else {
            showNotification(data.error || 'Login failed', 'error');
        }
    } catch (err) {
        console.error('Login error:', err);
        showNotification('Network error', 'error');
    }
}

// Register function
async function register(username, email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Registration successful! Please login.', 'success');
        } else {
            const errorMsg = data.errors ? data.errors.map(e => e.msg).join(', ') : data.error;
            showNotification(errorMsg || 'Registration failed', 'error');
        }
    } catch (err) {
        console.error('Register error:', err);
        showNotification('Network error', 'error');
    }
}

// Logout function
async function logout() {
    if (authToken) {
        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
        } catch (err) {
            console.error('Logout error:', err);
        }
    }
    
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    
    document.getElementById('auth-buttons').classList.remove('hidden');
    document.getElementById('user-menu').classList.add('hidden');
    document.getElementById('history').classList.add('hidden');
    
    showNotification('Logged out successfully', 'success');
    loadProducts(); // Reload products without top up buttons
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded shadow-lg z-50 animate-fade-in ${
        type === 'success' ? 'bg-green-600' : 'bg-red-600'
    } text-white`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}