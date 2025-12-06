// DOM Elements
const registrationForm = document.getElementById('registrationForm');
const submitBtn = document.getElementById('submitBtn');
const feedbackContainer = document.getElementById('feedbackContainer');
const apiResponse = document.getElementById('apiResponse');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const testGetBtn = document.getElementById('testGetBtn');
const testPostBtn = document.getElementById('testPostBtn');
const paymentSection = document.getElementById('paymentSection');
const paymentMethods = document.getElementById('paymentMethods');
const cardFields = document.getElementById('cardFields');
const paypalNotice = document.getElementById('paypalNotice');
const bankNotice = document.getElementById('bankNotice');
const cardNumber = document.getElementById('cardNumber');
const cardExpiry = document.getElementById('cardExpiry');
const cardCVC = document.getElementById('cardCVC');
const cardName = document.getElementById('cardName');

// Subscription plan radios
const freePlan = document.getElementById('free-plan');
const proPlan = document.getElementById('pro-plan');
const enterprisePlan = document.getElementById('enterprise-plan');

// Payment method variables
let selectedPaymentMethod = null;
let paymentData = {};

// Update status indicator
function updateStatus(status, message) {
    statusDot.className = 'status-dot';
    statusText.textContent = message;
    
    if (status === 'loading') {
        statusDot.classList.add('active');
    } else if (status === 'success') {
        statusDot.style.backgroundColor = '#2ecc71';
    } else if (status === 'error') {
        statusDot.style.backgroundColor = '#e74c3c';
    } else {
        statusDot.style.backgroundColor = '#f39c12';
    }
}

// Show feedback message
function showFeedback(type, message) {
    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = `feedback-message ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'loading') icon = 'fa-spinner fa-spin';
    
    feedbackDiv.innerHTML = `
        <i class="fas ${icon} feedback-icon"></i>
        <div>
            <strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}
        </div>
    `;
    
    feedbackContainer.prepend(feedbackDiv);
    
    // Remove feedback after 5 seconds (except for loading)
    if (type !== 'loading') {
        setTimeout(() => {
            feedbackDiv.remove();
        }, 5000);
    }
    
    return feedbackDiv;
}

// Clear all feedback messages
function clearFeedback() {
    feedbackContainer.innerHTML = '';
}

// Format and display API response
function displayAPIResponse(data, endpoint, method) {
    const timestamp = new Date().toLocaleTimeString();
    const formattedData = JSON.stringify(data, null, 2);
    
    apiResponse.innerHTML = `
<strong>Endpoint:</strong> ${endpoint}
<strong>Method:</strong> ${method}
<strong>Time:</strong> ${timestamp}
<strong>Response:</strong>
${formattedData}`;
}

// Toggle payment section based on subscription plan
function togglePaymentSection() {
    const selectedPlan = document.querySelector('input[name="subscription"]:checked').value;
    
    if (selectedPlan === 'pro' || selectedPlan === 'enterprise') {
        paymentSection.classList.add('visible');
        showFeedback('info', `Please select a payment method for your ${selectedPlan} plan`);
    } else {
        paymentSection.classList.remove('visible');
        selectedPaymentMethod = null;
        paymentData = {};
        resetPaymentUI();
    }
}

// Reset payment UI to initial state
function resetPaymentUI() {
    // Remove selected class from all payment methods
    document.querySelectorAll('.payment-method').forEach(method => {
        method.classList.remove('selected');
        method.querySelector('.check-icon').style.opacity = '0';
    });
    
    // Hide all payment details
    cardFields.style.display = 'none';
    paypalNotice.style.display = 'none';
    bankNotice.style.display = 'none';
    
    // Clear card fields
    cardNumber.value = '';
    cardExpiry.value = '';
    cardCVC.value = '';
    cardName.value = '';
}

// Handle payment method selection
function handlePaymentMethodSelection(method) {
    selectedPaymentMethod = method;
    
    // Update UI
    document.querySelectorAll('.payment-method').forEach(m => {
        if (m.dataset.method === method) {
            m.classList.add('selected');
            m.querySelector('.check-icon').style.opacity = '1';
        } else {
            m.classList.remove('selected');
            m.querySelector('.check-icon').style.opacity = '0';
        }
    });
    
    // Show relevant details based on payment method
    cardFields.style.display = 'none';
    paypalNotice.style.display = 'none';
    bankNotice.style.display = 'none';
    
    if (method === 'credit-card') {
        cardFields.style.display = 'grid';
        showFeedback('info', 'Please enter your credit card details');
    } else if (method === 'paypal') {
        paypalNotice.style.display = 'block';
        showFeedback('info', 'You will be redirected to PayPal after form submission');
    } else if (method === 'bank-transfer') {
        bankNotice.style.display = 'block';
        showFeedback('info', 'Bank transfer details will be emailed to you');
    }
}

// Validate form input
function validateFormInputs() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const terms = document.getElementById('terms').checked;
    
    // Basic validation
    if (!name) {
        showFeedback('error', 'Please enter your full name');
        return false;
    }
    
    if (!email) {
        showFeedback('error', 'Please enter your email address');
        return false;
    }
    
    // Simple email validation
    if (!email.includes('@') || !email.includes('.')) {
        showFeedback('error', 'Please enter a valid email address');
        return false;
    }
    
    if (!password) {
        showFeedback('error', 'Please enter a password');
        return false;
    }
    
    if (password.length < 6) {
        showFeedback('error', 'Password must be at least 6 characters long');
        return false;
    }
    
    if (!terms) {
        showFeedback('error', 'You must agree to the Terms & Conditions');
        return false;
    }
    
    return true;
}

// Validate payment information
function validatePayment() {
    const selectedPlan = document.querySelector('input[name="subscription"]:checked').value;
    
    // Free plan doesn't need payment validation
    if (selectedPlan === 'free') return true;
    
    // Paid plans require payment method selection
    if (!selectedPaymentMethod) {
        showFeedback('error', 'Please select a payment method for your paid subscription');
        return false;
    }
    
    // Validate credit card details if selected
    if (selectedPaymentMethod === 'credit-card') {
        const cardNumberVal = cardNumber.value.trim();
        const cardExpiryVal = cardExpiry.value.trim();
        const cardCVCVal = cardCVC.value.trim();
        const cardNameVal = cardName.value.trim();
        
        if (!cardNumberVal || !cardExpiryVal || !cardCVCVal || !cardNameVal) {
            showFeedback('error', 'Please fill in all credit card details');
            return false;
        }
        
        // Simple card validation
        if (cardNumberVal.replace(/\s/g, '').length < 16) {
            showFeedback('error', 'Please enter a valid 16-digit card number');
            return false;
        }
        
        if (!cardExpiryVal.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
            showFeedback('error', 'Please enter expiry date in MM/YY format');
            return false;
        }
        
        if (cardCVCVal.length < 3) {
            showFeedback('error', 'Please enter a valid CVC code');
            return false;
        }
        
        // Store card data
        paymentData = {
            method: 'credit-card',
            cardNumber: cardNumberVal.replace(/\s/g, ''),
            cardExpiry: cardExpiryVal,
            cardCVC: cardCVCVal,
            cardName: cardNameVal
        };
    } else if (selectedPaymentMethod === 'paypal') {
        paymentData = { method: 'paypal' };
    } else if (selectedPaymentMethod === 'bank-transfer') {
        paymentData = { method: 'bank-transfer' };
    }
    
    return true;
}

// Format card number as user types
function formatCardNumber() {
    let value = cardNumber.value.replace(/\D/g, '');
    let formatted = '';
    
    for (let i = 0; i < value.length && i < 16; i++) {
        if (i > 0 && i % 4 === 0) {
            formatted += ' ';
        }
        formatted += value[i];
    }
    
    cardNumber.value = formatted;
}

// Format expiry date as user types
function formatExpiryDate() {
    let value = cardExpiry.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        cardExpiry.value = value.substring(0, 2) + '/' + value.substring(2, 4);
    } else {
        cardExpiry.value = value;
    }
}

// Simulate API call to backend
async function callBackendAPI(endpoint, method, data = null) {
    // Show loading state
    updateStatus('loading', 'Calling backend API...');
    const loadingFeedback = showFeedback('loading', 'Sending request to backend API...');
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Randomly fail 20% of the time to demonstrate error handling
    const isSuccess = Math.random() > 0.2;
    
    // Simulate API response
    let response;
    if (isSuccess) {
        response = {
            status: 'success',
            message: method === 'POST' ? 'User registered successfully' : 'Data retrieved successfully',
            timestamp: new Date().toISOString(),
            data: data || { message: 'GET request successful' },
            userId: method === 'POST' ? 'USER_' + Math.floor(Math.random() * 10000) : null,
            subscription: data?.subscription || 'free',
            paymentMethod: data?.paymentData?.method || 'none'
        };
        
        // Add payment-specific success message
        if (data?.paymentData?.method === 'paypal') {
            response.paymentRedirect = 'https://paypal.com/checkout';
            response.message += '. You will be redirected to PayPal for payment.';
        } else if (data?.paymentData?.method === 'bank-transfer') {
            response.bankDetailsSent = true;
            response.message += '. Bank transfer details have been sent to your email.';
        } else if (data?.paymentData?.method === 'credit-card') {
            response.paymentProcessed = true;
            response.message += '. Your card has been charged successfully.';
        }
    } else {
        const errorMessages = [
            'Registration failed: Email already exists',
            'Registration failed: Server timeout',
            'Registration failed: Invalid payment information',
            'Registration failed: Network error'
        ];
        
        const randomError = errorMessages[Math.floor(Math.random() * errorMessages.length)];
        
        response = {
            status: 'error',
            message: method === 'POST' ? randomError : 'Failed to fetch data',
            errorCode: method === 'POST' ? 'REGISTRATION_FAILED' : 'FETCH_ERROR',
            timestamp: new Date().toISOString()
        };
    }
    
    // Remove loading feedback
    loadingFeedback.remove();
    
    // Update status and show feedback
    if (isSuccess) {
        updateStatus('success', 'API call successful');
        showFeedback('success', response.message);
    } else {
        updateStatus('error', 'API call failed');
        showFeedback('error', response.message);
    }
    
    // Display the response
    displayAPIResponse(response, endpoint, method);
    
    return response;
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate form inputs
    if (!validateFormInputs()) {
        return;
    }
    
    // Validate payment for paid plans
    if (!validatePayment()) {
        return;
    }
    
    // Get form data
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        country: document.getElementById('country').value,
        subscription: document.querySelector('input[name="subscription"]:checked').value,
        comments: document.getElementById('comments').value,
        terms: document.getElementById('terms').checked,
        registrationDate: new Date().toISOString()
    };
    
    // Add payment data if applicable
    if (formData.subscription !== 'free' && selectedPaymentMethod) {
        formData.paymentData = paymentData;
    }
    
    // Disable submit button during API call
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    // Clear previous feedback
    clearFeedback();
    
    try {
        // Call backend API
        const endpoint = 'https://api.example.com/register';
        const response = await callBackendAPI(endpoint, 'POST', formData);
        
        // If successful, reset form
        if (response.status === 'success') {
            registrationForm.reset();
            paymentSection.classList.remove('visible');
            resetPaymentUI();
            selectedPaymentMethod = null;
            paymentData = {};
            
            // Show success message with subscription details
            setTimeout(() => {
                showFeedback('success', `Thank you for registering! Your ${formData.subscription} plan is now active.`);
            }, 1000);
        }
    } catch (error) {
        showFeedback('error', 'An unexpected error occurred. Please try again.');
        console.error('Form submission error:', error);
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Registration';
    }
}

// Handle test GET request
async function handleTestGet() {
    clearFeedback();
    const endpoint = 'https://api.example.com/users';
    await callBackendAPI(endpoint, 'GET');
}

// Handle test POST request
async function handleTestPost() {
    clearFeedback();
    const testData = {
        test: true,
        message: "This is a test POST request",
        timestamp: new Date().toISOString()
    };
    const endpoint = 'https://api.example.com/test';
    await callBackendAPI(endpoint, 'POST', testData);
}

// Event Listeners
function initializeEventListeners() {
    // Form submission
    registrationForm.addEventListener('submit', handleFormSubmit);
    
    // Subscription plan changes
    freePlan.addEventListener('change', togglePaymentSection);
    proPlan.addEventListener('change', togglePaymentSection);
    enterprisePlan.addEventListener('change', togglePaymentSection);
    
    // Payment method selection
    paymentMethods.addEventListener('click', function(e) {
        const paymentMethod = e.target.closest('.payment-method');
        if (paymentMethod) {
            handlePaymentMethodSelection(paymentMethod.dataset.method);
        }
    });
    
    // Test API buttons
    testGetBtn.addEventListener('click', handleTestGet);
    testPostBtn.addEventListener('click', handleTestPost);
    
    // Card input formatting
    cardNumber.addEventListener('input', formatCardNumber);
    cardExpiry.addEventListener('input', formatExpiryDate);
    
    // Only allow numbers in CVC field
    cardCVC.addEventListener('input', function() {
        this.value = this.value.replace(/\D/g, '');
    });
}

// Initialize the application
function initApp() {
    // Initialize event listeners
    initializeEventListeners();
    
    // Initialize status indicator
    updateStatus('ready', 'Ready to submit form');
    
    // Display initial API response message
    displayAPIResponse(
        { 
            message: "Submit the form or test the API buttons to see responses here",
            note: "This demo simulates API calls with a 1.5 second delay and 80% success rate"
        },
        "No endpoint called yet",
        "N/A"
    );
    
    // Show welcome message
    setTimeout(() => {
        showFeedback('info', 'Welcome! Fill out the form to test the API integration.');
    }, 1000);
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);