@import "tailwindcss";

/* Playful, solid, high-contrast Neo-Brutalist borders and style enhancements */
.neo-border {
  border: 4px solid black;
}

.neo-shadow {
  box-shadow: 6px 6px 0px 0px rgba(0, 0, 0, 1);
}

.neo-shadow-lg {
  box-shadow: 8px 8px 0px 0px rgba(0, 0, 0, 1);
}

.neo-shadow-sm {
  box-shadow: 3px 3px 0px 0px rgba(0, 0, 0, 1);
}

/* Custom transitions and styling */
button, select, input, textarea {
  transition: all 0.15s ease-in-out;
}

button:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px 0px rgba(0, 0, 0, 1) !important;
}

/* Custom Leaflet Map styling overrides to match Tony Stark Command theme */
.leaflet-container {
  background: #030712 !important;
}

.leaflet-popup-content-wrapper {
  background: #090d16 !important;
  border: 2px solid #10b981 !important;
  color: #ffffff !important;
  border-radius: 0px !important;
  padding: 0px !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.8), 0 8px 10px -6px rgba(0, 0, 0, 0.8) !important;
}

.leaflet-popup-content {
  margin: 0px !important;
  border-radius: 0px !important;
}

.leaflet-popup-tip {
  background: #090d16 !important;
  border-left: 2px solid #10b981 !important;
  border-bottom: 2px solid #10b981 !important;
}

.leaflet-bar {
  border: 3px solid black !important;
  border-radius: 0px !important;
  box-shadow: 4px 4px 0px 0px rgba(0, 0, 0, 1) !important;
  overflow: hidden;
}

.leaflet-bar a {
  background-color: #0b0f19 !important;
  color: #ffffff !important;
  border-bottom: 2px solid black !important;
}

.leaflet-bar a:hover {
  background-color: #1f2937 !important;
  color: #10b981 !important;
}

.leaflet-control-attribution {
  background: rgba(11, 15, 25, 0.85) !important;
  color: #64748b !important;
  font-family: monospace !important;
  font-size: 8px !important;
  border-top: 1px solid #1e293b !important;
}
