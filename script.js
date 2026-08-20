// JavaScript Controller for CodeAlpha QuickBite Wireframes & UX Dashboard

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE VARIABLES ---
  let currentScreenId = 'welcome';

  // Cart items & pricing definitions
  const cart = {
    "Pizza Margherita": 1,
    "Chicken Pizza": 1
  };

  const prices = {
    "Pizza Margherita": 249,
    "Chicken Pizza": 299
  };

  const deliveryFee = 40;

  // --- UI SELECTORS ---
  const tabButtons = document.querySelectorAll('.tab-btn');
  const viewPanels = document.querySelectorAll('.view-panel');
  const quickSelectorDiv = document.getElementById('quick-selector-div');
  const screenJumpDropdown = document.getElementById('screen-jump-dropdown');
  const simulatorContainer = document.getElementById('interactive-screen-container');

  // Visual Fidelity Selectors
  const btnLowfiMode = document.getElementById('btn-lowfi-mode');
  const btnHifiMode = document.getElementById('btn-hifi-mode');
  const dashboardContainer = document.querySelector('.dashboard-container');

  // --- 1. DASHBOARD VIEW NAVIGATION (TABS) ---
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      // Update active tab button state
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update active view panel
      viewPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === targetTab) {
          panel.classList.add('active');
        }
      });

      // Show/Hide Quick Screen Jump select menu based on active tab
      if (targetTab === 'interactive-view') {
        quickSelectorDiv.style.display = 'block';
        // Render current screen if simulator is empty
        renderActiveSimulatorScreen();
      } else {
        quickSelectorDiv.style.display = 'none';
      }
    });
  });

  // --- 2. INTERACTIVE SIMULATOR CORE ROUTER ---
  function navigateTo(screenId) {
    currentScreenId = screenId;

    // Sync dropdown menu select value
    screenJumpDropdown.value = screenId;

    // Render
    renderActiveSimulatorScreen();
  }

  function renderActiveSimulatorScreen() {
    // 1. Find target master screen in the grid view
    const sourceScreen = document.getElementById(`grid-screen-${currentScreenId}`);
    if (!sourceScreen) {
      console.error(`Screen grid-screen-${currentScreenId} not found.`);
      return;
    }

    // 2. Clear current simulator view
    simulatorContainer.innerHTML = '';

    // 3. Clone node to preserve grid elements intact
    const clonedScreen = sourceScreen.cloneNode(true);

    // 4. Change id to avoid document duplication issues
    clonedScreen.id = `sim-screen-${currentScreenId}`;

    // 5. Inject into viewport
    simulatorContainer.appendChild(clonedScreen);

    // 6. Bind fresh events to interactive elements inside simulator
    bindSimulatorEvents(clonedScreen);

    // 7. Update cart values on the freshly loaded screen
    updateGlobalCartTotals();
  }

  // Bind dropdown to change simulator screen manually
  screenJumpDropdown.addEventListener('change', (e) => {
    navigateTo(e.target.value);
  });

  // --- 3. CLICK HANDLERS & ROUTING SCHEMES FOR SIMULATOR ---
  function bindSimulatorEvents(screenElement) {
    // Get started flows
    bindClick(screenElement, '.btn-start-flow', () => navigateTo('location'));
    bindClick(screenElement, '.btn-back-welcome', () => navigateTo('welcome'));

    // Location flows
    bindClick(screenElement, '.btn-current-location', () => {
      const input = screenElement.querySelector('.input-lowfi');
      if (input) {
        input.value = "📍 Current Coordinates, Wireframe St.";
      }
    });
    bindClick(screenElement, '.btn-location-continue', () => navigateTo('home'));
    bindClick(screenElement, '.btn-go-location', () => navigateTo('location'));

    // Search flows
    bindClick(screenElement, '.btn-go-search', () => navigateTo('search'));

    // Details flows
    bindClick(screenElement, '.btn-go-restaurant', () => navigateTo('restaurant'));

    // Cart actions inside details
    const addButtons = screenElement.querySelectorAll('.btn-add-item');
    addButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const itemName = btn.getAttribute('data-item-name');
        if (cart[itemName] !== undefined) {
          cart[itemName]++;
        } else {
          cart[itemName] = 1;
        }
        updateGlobalCartTotals();
      });
    });

    // Cart steppers inside Cart Review
    const minusButtons = screenElement.querySelectorAll('.btn-minus');
    minusButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const itemName = btn.getAttribute('data-name');
        if (cart[itemName] > 0) {
          cart[itemName]--;
          updateGlobalCartTotals();
        }
      });
    });

    const plusButtons = screenElement.querySelectorAll('.btn-plus');
    plusButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const itemName = btn.getAttribute('data-name');
        cart[itemName]++;
        updateGlobalCartTotals();
      });
    });

    // Cart Navigation
    bindClick(screenElement, '.btn-view-cart-trigger', () => navigateTo('cart'));
    bindClick(screenElement, '.btn-proceed-checkout', () => navigateTo('checkout'));

    // Checkout -> Conf
    bindClick(screenElement, '.btn-place-order', () => navigateTo('confirmation'));

    // Conf -> Track
    bindClick(screenElement, '.btn-track-order', () => navigateTo('tracking'));
    bindClick(screenElement, '.btn-back-confirmation', () => navigateTo('confirmation'));

    // General navigational shortcuts
    bindClick(screenElement, '.btn-go-home', () => navigateTo('home'));
    bindClick(screenElement, '.btn-go-cart', () => navigateTo('cart'));
    bindClick(screenElement, '.btn-go-profile', () => navigateTo('profile'));
    bindClick(screenElement, '.btn-back-home', () => navigateTo('home'));

    // Profile placeholders Alert popups
    const alertItems = screenElement.querySelectorAll('.profile-action-alert');
    alertItems.forEach(item => {
      item.addEventListener('click', () => {
        const actionName = item.getAttribute('data-action');
        alert(`[UX Prototype Info]\n\nThis is a low-fidelity wireframe concept.\nSelecting "${actionName}" triggers a secondary modal or setting viewport in production.`);
      });
    });
  }

  // Helper utility to safely bind click event to a selector
  function bindClick(parent, selector, callback) {
    const el = parent.querySelector(selector);
    if (el) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        callback();
      });
    }
  }

  // --- 4. DYNAMIC PRICING AND CART TOTALS SYNC ---
  // This updates values globally so BOTH Grid views and Simulator views are synchronized!
  function updateGlobalCartTotals() {
    let subtotal = 0;
    let itemCount = 0;

    for (const item in cart) {
      subtotal += cart[item] * prices[item];
      itemCount += cart[item];
    }

    const totalAmount = subtotal > 0 ? subtotal + deliveryFee : 0;

    // A. Update items subtotal & quantities text values (in Grid and Simulator)
    document.querySelectorAll('#cart-badge-count').forEach(el => {
      el.textContent = itemCount;
      el.style.display = itemCount > 0 ? 'inline-block' : 'none';
    });

    document.querySelectorAll('#cart-total-value').forEach(el => {
      el.textContent = '₹' + subtotal;
    });

    document.querySelectorAll('#summary-subtotal').forEach(el => {
      el.textContent = '₹' + subtotal;
    });

    document.querySelectorAll('#summary-total').forEach(el => {
      el.textContent = '₹' + totalAmount;
    });

    document.querySelectorAll('#checkout-subtotal').forEach(el => {
      el.textContent = '₹' + subtotal;
    });

    document.querySelectorAll('#checkout-total').forEach(el => {
      el.textContent = '₹' + totalAmount;
    });

    document.querySelectorAll('#btn-place-order-text').forEach(btn => {
      btn.textContent = `Place Order (₹${totalAmount})`;
    });

    // B. Sync quantity stepper label numbers inside cart screens
    for (const item in cart) {
      document.querySelectorAll(`.qty-val[data-name="${item}"]`).forEach(valSpan => {
        valSpan.textContent = cart[item];
      });

      // If quantity is 0, fade out the card representation visually
      document.querySelectorAll(`.cart-item[data-item-name="${item}"]`).forEach(row => {
        if (cart[item] === 0) {
          row.style.opacity = '0.3';
        } else {
          row.style.opacity = '1';
        }
      });
    }

    // C. Show/hide floating checkout bar based on item counts
    document.querySelectorAll('#floating-cart-bar').forEach(bar => {
      if (itemCount > 0) {
        bar.style.display = 'flex';
      } else {
        bar.style.display = 'none';
      }
    });
  }

  // --- 5. FLOW CHART & ANNOTATIONS INTERACTION ---
  // Clicking on boxes in User Flow or cards in UX Annotations opens that screen in Simulator
  const flowBoxes = document.querySelectorAll('.flow-step-box');
  flowBoxes.forEach(box => {
    box.addEventListener('click', () => {
      const targetScreen = box.getAttribute('data-screen');
      if (targetScreen) {
        // Swap tab to simulator
        const simTabButton = document.querySelector('.tab-btn[data-tab="interactive-view"]');
        if (simTabButton) simTabButton.click();
        // Route simulator to target
        navigateTo(targetScreen);
      }
    });
  });

  const annotationCards = document.querySelectorAll('.annotation-card');
  annotationCards.forEach(card => {
    card.addEventListener('click', () => {
      const targetScreen = card.getAttribute('data-screen');
      if (targetScreen) {
        // Swap tab to simulator
        const simTabButton = document.querySelector('.tab-btn[data-tab="interactive-view"]');
        if (simTabButton) simTabButton.click();
        // Route simulator to target
        navigateTo(targetScreen);
      }
    });
  });

  // --- 6. WIREFRAME PRESENTATION EXPORT LAYOUT GENERATION ---
  function initializePresentationGrid() {
    const presentationGrid = document.getElementById('presentation-screens-grid');
    if (!presentationGrid) return;

    // Clear any existing placeholders
    presentationGrid.innerHTML = '';

    const screensOrder = [
      { id: 'welcome', label: '01 — Welcome' },
      { id: 'location', label: '02 — Location' },
      { id: 'home', label: '03 — Home' },
      { id: 'search', label: '04 — Search' },
      { id: 'restaurant', label: '05 — Restaurant Details' },
      { id: 'cart', label: '06 — Cart' },
      { id: 'checkout', label: '07 — Checkout' },
      { id: 'confirmation', label: '08 — Order Confirmation' },
      { id: 'tracking', label: '09 — Order Tracking' },
      { id: 'profile', label: '10 — Profile' }
    ];

    screensOrder.forEach(item => {
      // Create wrapper card
      const wrapper = document.createElement('div');
      wrapper.className = 'pres-screen-wrapper';

      // Create label
      const label = document.createElement('div');
      label.className = 'pres-screen-label';
      label.textContent = item.label;
      wrapper.appendChild(label);

      // Create scaler container
      const container = document.createElement('div');
      container.className = 'pres-screen-container';

      // Find grid screen and clone it
      const gridScreen = document.getElementById(`grid-screen-${item.id}`);
      if (gridScreen) {
        const clone = gridScreen.cloneNode(true);
        clone.id = `pres-screen-${item.id}`;
        clone.className = 'wireframe-screen pres-screen-inner';

        // Append clone to container
        container.appendChild(clone);
      }

      wrapper.appendChild(container);
      presentationGrid.appendChild(wrapper);
    });
  }

  // Run initial calculations to sync text figures on load
  updateGlobalCartTotals();

  // Build export presentation grid view
  initializePresentationGrid();

  // --- 7. VISUAL FIDELITY THEME SWITCHER EVENT HANDLERS ---
  if (btnLowfiMode && btnHifiMode && dashboardContainer) {
    btnLowfiMode.addEventListener('click', () => {
      if (btnLowfiMode.classList.contains('active')) return;

      btnHifiMode.classList.remove('active');
      btnLowfiMode.classList.add('active');
      dashboardContainer.classList.remove('hifi-theme');

      // If we are currently inside the simulator view, re-render to sync classes
      const activeTabBtn = document.querySelector('.tab-btn.active');
      if (activeTabBtn && activeTabBtn.getAttribute('data-tab') === 'interactive-view') {
        renderActiveSimulatorScreen();
      }
    });

    btnHifiMode.addEventListener('click', () => {
      if (btnHifiMode.classList.contains('active')) return;

      btnLowfiMode.classList.remove('active');
      btnHifiMode.classList.add('active');
      dashboardContainer.classList.add('hifi-theme');

      // If we are currently inside the simulator view, re-render to sync classes
      const activeTabBtn = document.querySelector('.tab-btn.active');
      if (activeTabBtn && activeTabBtn.getAttribute('data-tab') === 'interactive-view') {
        renderActiveSimulatorScreen();
      }
    });
  }
});
