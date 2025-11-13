// Sistema principal de conexiones y nodos

const infoData = {
    "info-bio": `
        <h4>👤 Información Personal</h4>
        <p>Desarrollador especializado en crear automatizaciones en n8n con experiencia en creación de entornos 3D.</p>
        
        <h4>🎓 Formación Académica</h4>
        <p>• Bachillerato<br>
           • Estudiante de Ing. Multimedia en la Sanbuenaventura Cali</p>
        
        <h4>💪 Habilidades Técnicas</h4>
        <p><strong>General:</strong> JavaScript, Three.js, HTML5, After Effects, n8n<br>
           <strong>Fuertes:</strong> n8n, After Effects<br>
    `,
    "info-proyectos": `
        <h4>💼 Portfolio de Proyectos</h4>
        
        <h4>🖥️ Automatización de ordenes de producción para empresas de zapatos</h4>
        <p>Sistema automatizado de los procesos a seguir en la producción de zapatos.</p>
        
        <h4>🎮 Experiencia 3D Inmersiva</h4>
        <p>Galería virtual desarrollada con Three.js para exposición de obras digitales.</p>
        
        <h4>📱 Creación de contenido</h4>
        <p>Creador de contenido para influencers en crecimiento usando After Effects, MetaAds y Tik Tok Ads</p>
    `,
    "info-contacto": `
        <h4>📧 Contacto Directo</h4>
        <p><strong>Email profesional:</strong> angeladrian12344@gmail.com<br>
           <strong>Teléfono:</strong> +57 3015497869</p>
        
        <h4>🌐 Redes Profesionales</h4>
        <p><strong>LinkedIn:</strong> linkedin.com/in/einyel<br>
           <strong>GitHub:</strong> github.com/einyelgg-projects<br>
           <strong>Portfolio:</strong> kavod-dev.com</p>
    `
};

// Maneja las conexiones entre nodos
class ConnectionSystem {
    constructor() {
        this.connections = [];
        this.svg = document.getElementById('connections-svg');
        this.setupConnections();
        this.drawConnections();
        this.setupInteractions();
    }

    setupConnections() {
        // Configuración de las conexiones entre nodos
        this.connections = [
            { from: 'node-bio', to: 'node-projects', type: 'output-to-input' },
            { from: 'node-projects', to: 'node-contact', type: 'output-to-input' },
            { from: 'node-projects', to: 'node-3d', type: 'output-to-input' },
            { from: 'node-contact', to: 'node-bio', type: 'output-to-input' }
        ];
    }

    getNodeCenter(nodeId) {
        const node = document.getElementById(nodeId);
        if (!node) return null;
        
        const rect = node.getBoundingClientRect();
        const containerRect = document.querySelector('.workflow-container').getBoundingClientRect();
        
        return {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2
        };
    }

    getConnectionPoints(nodeId, type) {
        const node = document.getElementById(nodeId);
        if (!node) return null;
        
        const rect = node.getBoundingClientRect();
        const containerRect = document.querySelector('.workflow-container').getBoundingClientRect();
        
        const x = rect.left - containerRect.left;
        const y = rect.top - containerRect.top;
        
        if (type === 'output') {
            return {
                x: x + rect.width,
                y: y + rect.height / 2
            };
        } else {
            return {
                x: x,
                y: y + rect.height / 2
            };
        }
    }

    drawConnections() {
        this.svg.innerHTML = '';
        
        this.connections.forEach(conn => {
            const fromPoint = this.getConnectionPoints(conn.from, 'output');
            const toPoint = this.getConnectionPoints(conn.to, 'input');
            
            if (!fromPoint || !toPoint) return;
            
            const path = this.createCurvedPath(fromPoint, toPoint);
            this.drawConnectionPath(path, `${conn.from}-${conn.to}`);
        });
    }

    createCurvedPath(start, end) {
        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;
        
        const dx = Math.abs(end.x - start.x);
        const dy = Math.abs(end.y - start.y);
        
        let control1, control2;
        
        if (dx > dy) {
            control1 = { x: midX, y: start.y };
            control2 = { x: midX, y: end.y };
        } else {
            control1 = { x: start.x, y: midY };
            control2 = { x: end.x, y: midY };
        }
        
        return `M ${start.x} ${start.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`;
    }

    drawConnectionPath(pathData, id) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        path.setAttribute('class', 'connection-line');
        path.setAttribute('id', `connection-${id}`);
        path.setAttribute('data-from', id.split('-')[0]);
        path.setAttribute('data-to', id.split('-')[1]);
        this.svg.appendChild(path);
    }

    setupInteractions() {
        document.querySelectorAll('.node').forEach(node => {
            node.addEventListener('mouseenter', () => {
                this.highlightNodeConnections(node.id);
            });
            
            node.addEventListener('mouseleave', () => {
                this.resetConnections();
            });
        });
    }

    highlightNodeConnections(nodeId) {
        this.resetConnections();
        
        const relatedConnections = this.connections.filter(conn => 
            conn.from === nodeId || conn.to === nodeId
        );
        
        relatedConnections.forEach(conn => {
            const connectionId = `connection-${conn.from}-${conn.to}`;
            const connectionElement = document.getElementById(connectionId);
            if (connectionElement) {
                connectionElement.classList.add('active', 'pulsing');
            }
        });
    }

    resetConnections() {
        document.querySelectorAll('.connection-line').forEach(line => {
            line.classList.remove('active', 'pulsing');
        });
    }

    updateConnections() {
        this.drawConnections();
    }
}

// Inicialización
let connectionSystem;

document.addEventListener('DOMContentLoaded', () => {
    connectionSystem = new ConnectionSystem();
    
    // Redimensionar conexiones al cambiar tamaño de ventana
    window.addEventListener('resize', () => {
        setTimeout(() => {
            connectionSystem.updateConnections();
        }, 100);
    });

    // Interacción con los nodos
    document.querySelectorAll('.node').forEach(node => {
        node.addEventListener('click', (e) => {
            document.querySelectorAll('.node').forEach(n => n.classList.remove('selected'));
            
            if(node.id === 'node-3d') {
                document.getElementById('container-2d').style.opacity = '0';
                setTimeout(() => {
                    document.getElementById('container-2d').style.display = 'none';
                    document.getElementById('container-3d').style.display = 'block';
                    if(typeof init3DScene === 'function') init3DScene();
                }, 300);
            } else {
                node.classList.add('selected');
                const infoType = node.getAttribute('data-info');
                const nodeTitle = node.querySelector('.node-header').textContent.trim();
                
                document.getElementById('info-title').textContent = nodeTitle;
                document.getElementById('info-content').innerHTML = infoData[infoType];
                document.getElementById('info-panel').style.display = 'block';
            }
        });
    });

    document.getElementById('close-info').addEventListener('click', () => {
        document.getElementById('info-panel').style.display = 'none';
        document.querySelectorAll('.node').forEach(n => n.classList.remove('selected'));
        connectionSystem.resetConnections();
    });

    document.getElementById('back-button').addEventListener('click', () => {
        document.getElementById('container-3d').style.display = 'none';
        document.getElementById('container-2d').style.display = 'block';
        document.getElementById('container-2d').style.opacity = '1';
        connectionSystem.resetConnections();
    });

    document.addEventListener('click', (e) => {
        const panel = document.getElementById('info-panel');
        if (panel.style.display === 'block' && !panel.contains(e.target) && 
            !e.target.closest('.node')) {
            panel.style.display = 'none';
            document.querySelectorAll('.node').forEach(n => n.classList.remove('selected'));
            connectionSystem.resetConnections();
        }
    });
});