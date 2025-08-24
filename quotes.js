// Quotes page tab functionality
document.addEventListener('DOMContentLoaded', function() {
    const tabs = document.querySelectorAll('.quote-tab');
    const contents = document.querySelectorAll('.quote-content');

    // Tab switching functionality
    tabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(targetTab + '-content').classList.add('active');
        });
    });

    // Remove hover transform effects that might interfere
    tabs.forEach(tab => {
        tab.addEventListener('mouseenter', function() {
            // Only add subtle hover effect, no transform
            this.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
        });
        
        tab.addEventListener('mouseleave', function() {
            this.style.boxShadow = '';
        });
    });
});
