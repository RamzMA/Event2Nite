import './about.css';
import NavBar from '../components/NavBar'; 
import Footer from '../components/Footer';

function AboutPage() {
    return (
        <div className="about-page">
            <NavBar />
            <div className = "details">
                <h1>About us</h1>
                <p>Here are Event2nite, we hope you have a wonderful time signing up to differenr events, Zack, add more to this later.</p>
                <h2>F&Q</h2>
                <p>
                    Put some info here too Zack
                </p>
            </div>
            <Footer className = "footer"/>
        </div>
    );
}

export default AboutPage;