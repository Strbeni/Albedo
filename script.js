const firebaseConfig = {
    //firebase configuration details
    apiKey: process.env.apiKey,
    authDomain: process.env.authDomain,
    databaseURL: process.env.databaseURL,
    projectId: process.env.projectId,
    storageBucket: process.env.storageBucket,
    messagingSenderId: process.env.messagingSenderId,
    appId: process.env.appId,
    measurementId: process.env.measurementId
  };
    // Initialize Firebase  
    firebase.initializeApp(firebaseConfig);
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        if (!email || !password) {
            document.querySelector('.alert').textContent = 'Please fill out all the fields.';
            return;
        }
        firebase.database().ref('LoginInfo').push({
            name:name,
            email: email,
            password: password,
        }, (error) => {
            if (error) {
                document.querySelector('.alert').textContent = 'Your message could not be sent.';
            } else {
                contactForm.reset();
                document.querySelector('.alert').classList.add('alert-success');
                document.querySelector('.alert').textContent = 'Your message has been sent successfully.';
                console.log(email, password);
            }
        });
    });
