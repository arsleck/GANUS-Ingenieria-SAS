import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cloud, CloudOff, LoaderCircle } from "lucide-react";

import Modal from "../components/common/Modal";
import ServidorSincronizacion from "../components/configuracion/ServidorSincronizacion";
import { EVENTO_SINCRONIZACION, estadoSincronizacion } from "../services/sincronizacionService";

import { login, obtenerUsuarioSesion } from "../services/sessionManager";
import { rutaInicioPorRol } from "../services/permissionGuard";

import "../styles/login.css";

export default function Login() {

    const navigate = useNavigate();

    const [usuario, setUsuario] = useState("");

    const [password, setPassword] = useState("");

    const [error, setError] = useState("");

    const [verServidor, setVerServidor] = useState(false);

    const [sync, setSync] = useState(() => estadoSincronizacion());

    // Un dispositivo nuevo descarga los usuarios del cliente del
    // servidor; el estado se muestra para saber cuándo puede ingresar.
    useEffect(() => {
        const actualizar = () => setSync(estadoSincronizacion());
        window.addEventListener(EVENTO_SINCRONIZACION, actualizar);
        return () => window.removeEventListener(EVENTO_SINCRONIZACION, actualizar);
    }, []);

    // ======================================================
    // Iniciar sesión
    // ======================================================

    const ingresar = () => {

        const autenticado = login(

            usuario,

            password

        );

        if (!autenticado) {

            setError(

                sync.sincronizando

                    ? "Aún se están descargando los usuarios del servidor. Intente de nuevo en unos segundos."

                    : "Usuario o contraseña incorrectos."

            );

            return;

        }

        navigate(rutaInicioPorRol(obtenerUsuarioSesion()?.rol));

    };

    return (

        <div className="loginContainer">

            <div className="loginOverlay">

                <div className="loginCard">

                    <h1 className="logoLogin">

                        GANUS

                    </h1>

                    <p className="subtituloLogin">

                        Gestión Inteligente Ganadera

                    </p>

                    <form

                        onSubmit={(e) => {

                            e.preventDefault();

                            ingresar();

                        }}

                    >

                        <input

                            type="text"

                            placeholder="Usuario"

                            value={usuario}

                            onChange={(e) => {

                                setUsuario(e.target.value);

                                setError("");

                            }}

                        />

                        <input

                            type="password"

                            placeholder="Contraseña"

                            value={password}

                            onChange={(e) => {

                                setPassword(e.target.value);

                                setError("");

                            }}

                        />

                        {error && <p className="loginError" role="alert">{error}</p>}

                        <button

                            className="btnLogin"

                            type="submit"

                        >

                            Ingresar

                        </button>

                    </form>

                    <p

                        className="olvidePassword"

                        onClick={() => {

                            alert(

                                "Por favor comuníquese con el administrador del sistema."

                            );

                        }}

                    >

                        ¿Olvidaste tu contraseña?

                    </p>

                    <button

                        type="button"

                        className={`loginServidor ${sync.servidor && !sync.error ? "ok" : ""}`}

                        onClick={() => setVerServidor(true)}

                    >

                        {sync.sincronizando

                            ? <><LoaderCircle size={15} className="loginGirar" /> Descargando datos del servidor…</>

                            : sync.servidor && !sync.error

                                ? <><Cloud size={15} /> Conectado al servidor de GANUS</>

                                : <><CloudOff size={15} /> {!sync.servidor ? "Conectar con el servidor" : /clave/i.test(sync.error ?? "") ? "Falta la clave del servidor: toque para vincular" : "Sin conexión con el servidor"}</>}

                    </button>

                    <p className="textoInferior">

                        Controla, registra y optimiza todos los procesos de tu ganado desde un solo lugar.

                    </p>

                </div>

            </div>

            <Modal isOpen={verServidor} titulo="Servidor de GANUS" onClose={() => setVerServidor(false)}>

                <ServidorSincronizacion />

            </Modal>

        </div>

    );

}