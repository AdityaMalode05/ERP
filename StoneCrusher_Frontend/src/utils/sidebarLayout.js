/**
 * Sidebar Layout Utility
 * Handles dynamic layout adjustments based on sidebar state and screen size
 */

export class SidebarLayoutManager {
  constructor() {
    this.sidebarStates = {
      EXPANDED: 'sidebar-expanded',
      COLLAPSED: 'sidebar-collapsed', 
      HIDDEN: 'sidebar-hidden'
    };
    
    this.breakpoints = {
      MOBILE: 768,
      TABLET: 1024,
      DESKTOP: 1200
    };
    
    this.init();
  }

  init() {
    // Listen for resize events
    window.addEventListener('resize', this.handleResize.bind(this));
    
    // Listen for sidebar toggle events (if you have them)
    document.addEventListener('sidebarToggle', this.handleSidebarToggle.bind(this));
    
    // Initial setup
    this.updateLayout();
  }

  getCurrentScreenSize() {
    const width = window.innerWidth;
    if (width <= this.breakpoints.MOBILE) return 'mobile';
    if (width <= this.breakpoints.TABLET) return 'tablet';
    if (width <= this.breakpoints.DESKTOP) return 'desktop';
    return 'large-desktop';
  }

  handleResize() {
    this.updateLayout();
  }

  handleSidebarToggle(event) {
    const { isCollapsed, isHidden } = event.detail || {};
    this.updateSidebarState(isCollapsed, isHidden);
  }

  updateSidebarState(isCollapsed = false, isHidden = false) {
    const body = document.body;
    
    // Remove all sidebar state classes
    Object.values(this.sidebarStates).forEach(className => {
      body.classList.remove(className);
    });
    
    // Add appropriate state class
    if (isHidden) {
      body.classList.add(this.sidebarStates.HIDDEN);
    } else if (isCollapsed) {
      body.classList.add(this.sidebarStates.COLLAPSED);
    } else {
      body.classList.add(this.sidebarStates.EXPANDED);
    }
    
    this.updateLayout();
  }

  updateLayout() {
    const screenSize = this.getCurrentScreenSize();
    const body = document.body;
    
    // Force mobile layout on small screens
    if (screenSize === 'mobile' || screenSize === 'tablet') {
      body.classList.add('force-mobile-layout');
      body.classList.remove('respect-sidebar', 'respect-collapsed-sidebar');
    } else {
      body.classList.remove('force-mobile-layout');
      
      // Apply appropriate layout based on sidebar state
      if (body.classList.contains(this.sidebarStates.HIDDEN)) {
        body.classList.add('force-full-width');
        body.classList.remove('respect-sidebar', 'respect-collapsed-sidebar');
      } else if (body.classList.contains(this.sidebarStates.COLLAPSED)) {
        body.classList.add('respect-collapsed-sidebar');
        body.classList.remove('force-full-width', 'respect-sidebar');
      } else {
        body.classList.add('respect-sidebar');
        body.classList.remove('force-full-width', 'respect-collapsed-sidebar');
      }
    }
  }

  // Public methods for manual control
  setSidebarExpanded() {
    this.updateSidebarState(false, false);
  }

  setSidebarCollapsed() {
    this.updateSidebarState(true, false);
  }

  setSidebarHidden() {
    this.updateSidebarState(false, true);
  }

  // Method to get current layout info
  getLayoutInfo() {
    return {
      screenSize: this.getCurrentScreenSize(),
      sidebarState: this.getCurrentSidebarState(),
      isMobileLayout: document.body.classList.contains('force-mobile-layout')
    };
  }

  getCurrentSidebarState() {
    const body = document.body;
    if (body.classList.contains(this.sidebarStates.HIDDEN)) return 'hidden';
    if (body.classList.contains(this.sidebarStates.COLLAPSED)) return 'collapsed';
    if (body.classList.contains(this.sidebarStates.EXPANDED)) return 'expanded';
    return 'unknown';
  }
}

// Auto-initialize when imported
let layoutManager;

export const initSidebarLayout = () => {
  if (!layoutManager) {
    layoutManager = new SidebarLayoutManager();
  }
  return layoutManager;
};

// Export singleton instance
export default initSidebarLayout();
