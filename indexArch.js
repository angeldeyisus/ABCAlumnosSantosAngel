// Modulos clases que se necesitan
const fs = require('fs');
const readline = require('readline');
const Alumno = require('./alumnos');
const Carrera = require('./carreras');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const dataFolder = './data/';
const alumnosFile = dataFolder + 'alumnos.json';
const carrerasFile = dataFolder + 'carreras.json';

let alumnos = [];
let carreras = [];

// Cargar datos desde archivos JSON
function cargarDatos() {
    if (fs.existsSync(alumnosFile)) {
        alumnos = JSON.parse(fs.readFileSync(alumnosFile));
    }
    if (fs.existsSync(carrerasFile)) {
        carreras = JSON.parse(fs.readFileSync(carrerasFile));
    }
}

// Guardar datos en archivos JSON
function guardarDatos() {
    if (!fs.existsSync(dataFolder)) {
        fs.mkdirSync(dataFolder);
    }
    fs.writeFileSync(alumnosFile, JSON.stringify(alumnos, null, 2));
    fs.writeFileSync(carrerasFile, JSON.stringify(carreras, null, 2));
}

function mostrarMenuPrincipal() {
    console.log('\n** Menú **');
    console.log('1. Alumnos');
    console.log('2. Carreras');
    console.log('3. Salir');
}

function mostrarSubMenuEntidad(entidad) {
    console.log(`\n** ${entidad} **`);
    console.log('1. Ver listado');
    console.log('2. Agregar');
    console.log('3. Borrar');
    console.log('4. Cambiar');
    if (entidad === 'alumnos') {
        console.log('5. Asignar alumno a carrera');
    }
    console.log('6. Volver al menú principal');
}

// Mostrar listado de alumnos o carreras
function mostrarListado(entidad) {
    console.log(`\nListado de ${entidad}:`);
    if (entidad === 'alumnos') {
        if (alumnos.length === 0) return console.log('No hay alumnos registrados.');
        alumnos.forEach(a => {
            console.log(`ID: ${a.id} | Nombre: ${a.nombre} | Carrera: ${a.carrera ? a.carrera : 'Sin asignar'}`);
        });
    } else {
        if (carreras.length === 0) return console.log('No hay carreras registradas.');
        carreras.forEach(c => {
            console.log(`ID: ${c.id} | Nombre: ${c.nombre} | Alumnos: ${c.alumnos.length}`);
        });
    }
}

// Agregar alumno o carrera
function agregar(entidad, clase) {
    rl.question(`Ingrese el nombre del nuevo ${entidad}: `, nombre => {
        const id = entidad === 'alumnos' ? alumnos.length + 1 : carreras.length + 1;
        const nuevo = new clase(id, nombre);
        if (entidad === 'alumnos') {
            alumnos.push(nuevo);
        } else {
            carreras.push(nuevo);
        }
        guardarDatos();
        console.log(`${entidad.slice(0, -1)} agregado con éxito.`);
        seleccionarAccionEntidad(entidad);
    });
}

// Borrar alumno o carrera
function borrar(entidad) {
    mostrarListado(entidad);
    rl.question(`Ingrese el ID del ${entidad.slice(0, -1)} que desea borrar: `, id => {
        id = parseInt(id);
        if (entidad === 'alumnos') {
            alumnos = alumnos.filter(a => a.id !== id);
        } else {
            carreras = carreras.filter(c => c.id !== id);
        }
        guardarDatos();
        console.log(`${entidad.slice(0, -1)} borrado con éxito.`);
        seleccionarAccionEntidad(entidad);
    });
}

// Cambiar nombre de alumno o carrera
function cambiar(entidad) {
    mostrarListado(entidad);
    rl.question(`Ingrese el ID del ${entidad.slice(0, -1)} que desea cambiar: `, id => {
        id = parseInt(id);
        rl.question('Ingrese el nuevo nombre: ', nuevoNombre => {
            if (entidad === 'alumnos') {
                const alumno = alumnos.find(a => a.id === id);
                if (alumno) alumno.nombre = nuevoNombre;
            } else {
                const carrera = carreras.find(c => c.id === id);
                if (carrera) carrera.nombre = nuevoNombre;
            }
            guardarDatos();
            console.log(`${entidad.slice(0, -1)} actualizado con éxito.`);
            seleccionarAccionEntidad(entidad);
        });
    });
}

// Asignar un alumno a una carrera
function asignarAlumnoACarrera() {
    mostrarListado('alumnos');
    rl.question('Ingrese el ID del alumno que desea asignar a una carrera: ', idAlumno => {
        idAlumno = parseInt(idAlumno);
        const alumno = alumnos.find(a => a.id === idAlumno);
        if (!alumno) {
            console.log('Alumno no encontrado.');
            return seleccionarAccionEntidad('alumnos');
        }

        mostrarListado('carreras');
        rl.question('Ingrese el ID de la carrera: ', idCarrera => {
            idCarrera = parseInt(idCarrera);
            const carrera = carreras.find(c => c.id === idCarrera);
            if (!carrera) {
                console.log('Carrera no encontrada.');
                return seleccionarAccionEntidad('alumnos');
            }

            alumno.carrera = carrera.nombre;
            carrera.alumnos.push(alumno.id);

            guardarDatos();
            console.log(`Alumno ${alumno.nombre} asignado a la carrera ${carrera.nombre}.`);
            seleccionarAccionEntidad('alumnos');
        });
    });
}

function seleccionarAccionPrincipal() {
    cargarDatos();
    mostrarMenuPrincipal();
    rl.question('Seleccione una opción: ', opcion => {
        switch (opcion) {
            case '1':
                seleccionarAccionEntidad('alumnos');
                break;
            case '2':
                seleccionarAccionEntidad('carreras');
                break;
            case '3':
                console.log('¡Hasta luego!');
                guardarDatos();
                rl.close();
                break;
            default:
                console.log('Opción no válida.');
                seleccionarAccionPrincipal();
        }
    });
}

// Submenú de acciones en entidad
function seleccionarAccionEntidad(entidad) {
    cargarDatos();
    mostrarSubMenuEntidad(entidad);
    rl.question(`Seleccione una opción en ${entidad}: `, opcion => {
        switch (opcion) {
            case '1':
                mostrarListado(entidad);
                seleccionarAccionEntidad(entidad);
                break;
            case '2':
                agregar(entidad, entidad === 'alumnos' ? Alumno : Carrera);
                break;
            case '3':
                borrar(entidad);
                break;
            case '4':
                cambiar(entidad);
                break;
            case '5':
                if (entidad === 'alumnos') {
                    asignarAlumnoACarrera();
                } else {
                    console.log('Opción no válida.');
                    seleccionarAccionEntidad(entidad);
                }
                break;
            case '6':
                seleccionarAccionPrincipal();
                break;
            default:
                console.log('Opción no válida.');
                seleccionarAccionEntidad(entidad);
        }
    });
}

// Iniciar el programa
seleccionarAccionPrincipal();
