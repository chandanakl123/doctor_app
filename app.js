/**
 * DocCare - Application Logic
 */

class AppLogic {
    constructor() {
        this.currentView = 'home';
        this.doctors = [
            { id: 1, name: "Dr. Sarah Jenkins", specialty: "Cardiologist", rating: 4.9, available: true, image: "https://i.pravatar.cc/150?img=47" },
            { id: 2, name: "Dr. Michael Chen", specialty: "Dermatologist", rating: 4.8, available: true, image: "https://i.pravatar.cc/150?img=11" },
            { id: 3, name: "Dr. Emily Blunt", specialty: "Pediatrician", rating: 4.9, available: false, image: "https://i.pravatar.cc/150?img=5" },
            { id: 4, name: "Dr. James Wilson", specialty: "Neurologist", rating: 4.7, available: true, image: "https://i.pravatar.cc/150?img=60" },
            { id: 5, name: "Dr. Aliyah Rahman", specialty: "General Practice", rating: 4.8, available: true, image: "https://i.pravatar.cc/150?img=42" }
        ];
        this.selectedDoctorId = null;
        this.appointments = [];
        this.init();
    }

    init() {
        // Setup Navigation Listeners
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const target = e.currentTarget.getAttribute('data-target');
                if (target) this.navigate(target);
            });
        });

        this.loadAppointments();
        
        // Render initial views
        this.renderHome();
        this.renderBookingList();
        this.renderReminders();
    }

    navigate(targetViewId) {
        if (this.currentView === targetViewId) return;

        // Update Nav UI
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[data-target="${targetViewId}"]`);
        if(activeNav) activeNav.classList.add('active');

        // Update Views
        document.querySelectorAll('.view').forEach(el => {
            if (el.id === `view-${targetViewId}`) {
                el.classList.remove('hidden');
                el.classList.add('active');
            } else {
                el.classList.add('hidden');
                el.classList.remove('active');
            }
        });

        this.currentView = targetViewId;
        
        // Trigger view-specific renders
        if (targetViewId === 'home') this.renderHome();
        if (targetViewId === 'reminders') this.renderReminders();
        
        // Reset booking flow on navigate away
        if (targetViewId !== 'book' && this.selectedDoctorId !== null) {
            this.selectedDoctorId = null;
            this.renderBookingList();
        }
    }

    showLoader(duration = 500) {
        return new Promise(resolve => {
            const loader = document.getElementById('loader');
            loader.classList.remove('hidden');
            setTimeout(() => {
                loader.classList.add('hidden');
                resolve();
            }, duration);
        });
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = document.createElement('i');
        icon.className = type === 'success' ? 'ph ph-check-circle' : 'ph ph-warning-circle';
        
        const text = document.createElement('span');
        text.textContent = message;
        
        toast.appendChild(icon);
        toast.appendChild(text);
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // --- Render Logic ---

    renderHome() {
        const homeBody = document.querySelector('#view-home .view-body');
        
        // Find upcoming appointment
        const now = new Date();
        const upcoming = this.appointments
            .filter(app => new Date(app.dateTime) > now)
            .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime))[0];

        if (upcoming) {
            const doctor = this.doctors.find(d => d.id === upcoming.doctorId);
            const dateObj = new Date(upcoming.dateTime);
            const dateStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit' });

            homeBody.innerHTML = `
                <div class="card premium-card">
                    <div class="card-content">
                        <h3>Upcoming Appointment</h3>
                        <div class="doctor-card" style="border: none; padding: var(--space-3) 0; margin-top: var(--space-2);">
                            <img src="${doctor.image}" class="doctor-img" style="width: 50px; height: 50px;">
                            <div class="doctor-info">
                                <h4 class="doctor-name">${doctor.name}</h4>
                                <p class="text-sm text-muted">${doctor.specialty}</p>
                            </div>
                        </div>
                        <div class="appointment-time text-sm" style="background: rgba(255,255,255,0.5); padding: 8px; border-radius: 8px; margin-top: 8px;">
                            <i class="ph ph-calendar"></i> ${dateStr} at ${timeStr}
                        </div>
                        <button class="btn btn-outline w-100 mt-3" onclick="app.navigate('reminders')">View Details</button>
                    </div>
                </div>
            `;
        } else {
            homeBody.innerHTML = `
                <div class="card premium-card">
                    <div class="card-content">
                        <h3>No Upcoming Appointments</h3>
                        <p class="text-muted text-sm mt-2">Book a specialist today to get started with your health journey.</p>
                        <button class="btn btn-primary mt-3" onclick="app.navigate('book')">Book Now</button>
                    </div>
                </div>
            `;
        }
    }

    renderBookingList() {
        const container = document.getElementById('booking-flow');
        
        let html = `
            <p class="text-muted mb-4 pb-2">Select a specialist from our verified network.</p>
            <div class="doctor-list">
        `;
        
        this.doctors.forEach(doc => {
            const tag = doc.available 
                ? '<span class="tag available">Available</span>' 
                : '<span class="tag unavailable">Fully Booked</span>';
                
            html += `
                <div class="card doctor-card" onclick="app.selectDoctor(${doc.id})">
                    <img src="${doc.image}" alt="${doc.name}" class="doctor-img">
                    <div class="doctor-info">
                        <h3 class="doctor-name text-sm">${doc.name}</h3>
                        <p class="text-muted text-sm">${doc.specialty}</p>
                        <div class="rating mt-2">
                            <i class="ph-fill ph-star"></i> ${doc.rating}
                        </div>
                        ${tag}
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
        container.innerHTML = html;
    }

    selectDoctor(id) {
        const doctor = this.doctors.find(d => d.id === id);
        if (!doctor.available) {
            this.showToast('This doctor is currently unavailable.', 'error');
            return;
        }
        
        this.selectedDoctorId = id;
        this.renderBookingForm(doctor);
    }

    renderBookingForm(doctor) {
        const container = document.getElementById('booking-flow');
        
        // Generate mock dates (next 3 days)
        const dates = [];
        for(let i=1; i<=3; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }
        
        const dateOptions = dates.map(d => `<option value="${d}">${new Date(d).toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'})}</option>`).join('');
        
        // Generate mock times
        const times = ['09:00', '10:30', '13:00', '14:30', '16:00'];
        const timeOptions = times.map(t => `<div class="time-slot" onclick="app.selectTimeSlot(this, '${t}')">${t}</div>`).join('');

        container.innerHTML = `
            <div class="mb-4">
                <button class="btn btn-outline btn-sm mb-3" onclick="app.renderBookingList()" style="border: none; padding-left: 0;">
                    <i class="ph ph-arrow-left"></i> Back to Specialists
                </button>
            </div>
            
            <div class="card doctor-card" style="margin-bottom: var(--space-4);">
                <img src="${doctor.image}" class="doctor-img">
                <div class="doctor-info">
                    <h3 class="doctor-name">${doctor.name}</h3>
                    <p class="text-muted text-sm">${doctor.specialty}</p>
                </div>
            </div>

            <div class="booking-form">
                <h3>Select Date & Time</h3>
                <form id="bookForm" onsubmit="event.preventDefault(); app.confirmBooking();">
                    <div class="form-group mt-3">
                        <label class="form-label">Date</label>
                        <select class="form-control" id="bookDate" required>
                            <option value="">Choose a date...</option>
                            ${dateOptions}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Available Times</label>
                        <div class="time-slots" id="bookTimeSlots">
                            ${timeOptions}
                        </div>
                        <input type="hidden" id="bookTime" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Reason for Visit</label>
                        <input type="text" class="form-control" id="bookReason" placeholder="e.g., Annual Checkup" required>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100 mt-2">Confirm Appointment</button>
                </form>
            </div>
        `;
    }

    selectTimeSlot(el, time) {
        document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
        el.classList.add('selected');
        document.getElementById('bookTime').value = time;
    }

    async confirmBooking() {
        const date = document.getElementById('bookDate').value;
        const time = document.getElementById('bookTime').value;
        const reason = document.getElementById('bookReason').value;

        if (!date || !time) {
            this.showToast('Please select a date and time.', 'error');
            return;
        }

        await this.showLoader(800);

        const dateTimeStr = `${date}T${time}:00`;
        const newAppointment = {
            id: Date.now().toString(),
            doctorId: this.selectedDoctorId,
            dateTime: dateTimeStr,
            reason: reason,
            status: 'confirmed'
        };

        this.appointments.push(newAppointment);
        this.saveAppointments();
        
        this.showToast('Appointment Confirmed!');
        this.selectedDoctorId = null;
        this.renderBookingList(); // Reset UI
        this.navigate('reminders'); // Take user to reminders
    }

    renderReminders() {
        const container = document.getElementById('reminders-list');
        
        if (this.appointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-bell-slash text-muted" style="font-size: 3rem;"></i>
                    <p class="text-muted mt-2">No active reminders</p>
                    <button class="btn btn-outline btn-sm mt-3" onclick="app.navigate('book')">Book Now</button>
                </div>
            `;
            return;
        }

        let html = '<div class="appointment-list">';
        const now = new Date();

        // Sort by date approaching
        const sorted = [...this.appointments].sort((a,b) => new Date(a.dateTime) - new Date(b.dateTime));

        sorted.forEach(app => {
            const dateObj = new Date(app.dateTime);
            const isPast = dateObj < now;
            const doctor = this.doctors.find(d => d.id === app.doctorId);
            
            const dateStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit' });

            html += `
                <div class="card appointment-card ${isPast ? 'past' : ''}">
                    <div class="appointment-header">
                        <div>
                            <h3 class="text-sm">Consultation</h3>
                            <p class="text-muted text-sm mt-1">with ${doctor.name}</p>
                        </div>
                        <span class="tag ${isPast ? 'unavailable' : 'available'}">${isPast ? 'Completed' : 'Upcoming'}</span>
                    </div>
                    
                    <div class="appointment-time mt-2 mb-2">
                        <i class="ph ph-clock"></i> ${dateStr} at ${timeStr}
                    </div>
                    <p class="text-sm">Reason: <em>${app.reason}</em></p>
                    
                    ${!isPast ? `
                    <div class="action-btns">
                        <button class="btn btn-danger btn-sm" onclick="app.cancelAppointment('${app.id}')">Cancel</button>
                    </div>
                    ` : ''}
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    cancelAppointment(id) {
        if(confirm("Are you sure you want to cancel this appointment?")) {
            this.appointments = this.appointments.filter(a => a.id !== id);
            this.saveAppointments();
            this.showToast('Appointment cancelled.');
            this.renderReminders();
        }
    }
    
    // Storage
    loadAppointments() {
        const stored = localStorage.getItem('doccare_appointments');
        if (stored) {
            try {
                this.appointments = JSON.parse(stored);
            } catch(e) { console.error("Parse error"); }
        }
    }
    
    saveAppointments() {
        localStorage.setItem('doccare_appointments', JSON.stringify(this.appointments));
    }
}

// Instantiate
const app = new AppLogic();
