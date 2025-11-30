import './privacy.css';
import NavBar from '../components/NavBar'; 
import Footer from '../components/Footer';

function PrivacyPage()
{
    return(
        <div className = "privacy-page">
            <NavBar />
            <div className = "details">
                <h1>Since I am a CS student and not a lawyer, I don't know the real legal terms</h1>
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam nec elit scelerisque lacus blandit tristique sit amet dignissim tellus. Nulla pellentesque lorem et aliquam varius. Nullam at sapien lorem. Donec pharetra vulputate erat in volutpat. Proin commodo, massa in feugiat maximus, dui leo convallis enim, ac suscipit leo sapien sed est. Fusce pharetra eros viverra dolor finibus, ut facilisis ante hendrerit. Morbi tincidunt vitae sem eget gravida. Etiam id viverra mauris. Vestibulum diam ex, pharetra et quam vitae, pellentesque placerat tortor.
                    Sed iaculis odio ac felis suscipit, sit amet eleifend magna feugiat. Aenean scelerisque ultrices arcu, at aliquam orci aliquam ut. Pellentesque eu nibh mi. Cras nec sodales nulla, eleifend placerat metus. Fusce venenatis velit id nulla imperdiet elementum. Fusce interdum est eu mauris ornare, eget mollis lorem scelerisque. Pellentesque non rhoncus erat. Aliquam faucibus porttitor sem, a pellentesque quam feugiat et.
                    Morbi sed ex finibus, gravida lectus vel, tristique massa. Aliquam sed tincidunt sapien, non laoreet leo. Pellentesque enim nisi, finibus nec euismod sit amet, faucibus ut est. Cras pellentesque, massa sit amet condimentum rutrum, ligula magna viverra orci, eu fermentum augue felis et lorem. Praesent facilisis, dolor non venenatis maximus, mauris leo tincidunt ante, at cursus massa neque ac ipsum. Nunc at ligula quis nisi maximus fringilla. Aenean ut iaculis nisi. Donec sed molestie libero. Sed eros nisi, euismod quis ligula commodo, efficitur feugiat sem.
                </p>
            </div>
            <Footer />
        </div>
    )
}

export default PrivacyPage;