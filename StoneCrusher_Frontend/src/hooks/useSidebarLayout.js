import { useEffect, useState } from 'react';

/**
 * React Hook for Sidebar Layout Management
 * Handles responsive layout adjustments for sidebar states
 */
export const useSidebarLayout = () => {
  const [layoutInfo, setLayoutInfo] = useState({
    screenSize: 'desktop',
    sidebarState: 'expanded',
    isMobileLayout: false
  });

  const getCurrentScreenSize = () => {
    const width = window.innerWidth;
    if (width <= 768) return 'mobile';
    if (width <= 1024) return 'tablet';
    if (width <= 1200) return 'desktop';
    return 'large-desktop';
  };

  const updateLayout = (isCollapsed = false, isHidden = false) => {
    const screenSize = getCurrentScreenSize();
    const body = document.body;
    
    // Remove all layout classes
    body.classList.remove(
      'sidebar-expanded', 
      'sidebar-collapsed', 
      'sidebar-hidden',
      'force-mobile-layout',
      'force-full-width',
      'respect-sidebar',
      'respect-collapsed-sidebar'
    );
    
    // Force mobile layout on small screens
    if (screenSize === 'mobile' || screenSize === 'tablet') {
      body.classList.add('force-mobile-layout');
      setLayoutInfo({
        screenSize,
        sidebarState: 'mobile',
        isMobileLayout: true
      });
    } else {
      // Desktop layouts
      let sidebarState = 'expanded';
      
      if (isHidden) {
        body.classList.add('sidebar-hidden', 'force-full-width');
        sidebarState = 'hidden';
      } else if (isCollapsed) {
        body.classList.add('sidebar-collapsed', 'respect-collapsed-sidebar');
        sidebarState = 'collapsed';
      } else {
        body.classList.add('sidebar-expanded', 'respect-sidebar');
        sidebarState = 'expanded';
      }
      
      setLayoutInfo({
        screenSize,
        sidebarState,
        isMobileLayout: false
      });
    }
  };

  useEffect(() => {
    // Initial layout setup
    updateLayout();
    
    // Handle window resize
    const handleResize = () => {
      updateLayout();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Public methods
  const setSidebarExpanded = () => updateLayout(false, false);
  const setSidebarCollapsed = () => updateLayout(true, false);
  const setSidebarHidden = () => updateLayout(false, true);

  return {
    layoutInfo,
    setSidebarExpanded,
    setSidebarCollapsed,
    setSidebarHidden,
    updateLayout
  };
};

export default useSidebarLayout;
