import './contact.css';
import NavBar from '../components/NavBar'; 
import Footer from '../components/Footer';

function ContactPage()
{
    return(
        <div className = "contact-page">
            <NavBar />
            <div className = "details">
                <h2>Contact us here for any problems</h2>
                <h4>Customer Support</h4>
                <p>Email: notreal@fake.com</p>
                <p>Phone: 000 000 000 000</p>
                <h4>Queries</h4>
                <p>Email: notreal@fake.com</p>
                <p>Phone: 000 000 000 000</p>
                <h4>Bug reports</h4>
                <p>Email: notreal@fake.com</p>
                <p>Phone: 000 000 000 000</p>
                <h4>Address</h4>
                <p>308 Negra Arroyo Lane, Albuquerque, New Mexico, 87104</p>
            </div>
            <Footer />
        </div>
    )
}

export default ContactPage;