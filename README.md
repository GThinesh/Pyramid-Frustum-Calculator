# Pyramid Frustum Calculator & 3D Simulator

An interactive web application for calculating and visualizing pyramid frustum (truncated pyramid) dimensions with real-time 3D rendering.

![Screenshot](https://raw.githubusercontent.com/example/frustum-calc/main/screenshot.png)

## Features

- **Multiple Calculation Modes**
  - Height + Top Width (direct input)
  - Height + Slope Angle (auto-calculates top dimensions)
  - Slant Height + Slope Angle

- **Real-time 3D Visualization**
  - Interactive Three.js rendering
  - Dimension labels on all edges
  - Orbit controls (rotate, zoom, pan)
  - Wireframe toggle

- **Calculated Outputs**
  - Top width/length
  - Vertical height
  - Slant heights (width and length directions)
  - Edge length (corner to corner)
  - Surface area and volume

## Getting Started

### Prerequisites
A modern web browser with ES modules support (Chrome, Firefox, Edge, Safari)

### Running Locally

Due to browser CORS restrictions with ES modules, you need to serve the files via a local server:

**Using Python:**
```bash
cd square-frustum-calc
python -m http.server 8000
```
Then open: http://localhost:8000

**Using Node.js:**
```bash
npx serve .
```

**Using VS Code:**
Install the "Live Server" extension and click "Go Live"

## Usage

1. Enter the **bottom width** and **bottom length** (required)
2. Select a **calculation mode**:
   - *Height + Top Width*: Enter all dimensions directly
   - *Height + Slope Angle*: Enter height and slope angle to auto-calculate top
   - *Slant Height + Slope Angle*: Enter slant height and angle
3. View the 3D model on the right panel
4. Interact with the 3D view:
   - **Drag** to rotate
   - **Scroll** to zoom
   - **Shift+Drag** to pan
5. Use control buttons to reset view, toggle labels, or show wireframe

## Technology Stack

- HTML5 / CSS3
- Vanilla JavaScript (ES Modules)
- [Three.js](https://threejs.org/) - 3D rendering
- CSS2DRenderer - Dimension labels

## File Structure

```
square-frustum-calc/
├── index.html    # Main HTML structure
├── style.css     # Premium dark theme styling
├── script.js     # Three.js visualization + calculations
└── README.md     # This file
```

## License

MIT License - feel free to use and modify as needed.
