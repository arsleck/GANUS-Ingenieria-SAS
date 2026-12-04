import Sidebar from "./Sidebar";
import Navbar from "./Navbar";


export default function AppLayout({ children }) {

    return (

        <>

            <Sidebar />

            <Navbar />


            {children}

        </>

    );

}