# darija translator

mini project 2 - web services (master wisd)

## video demo

[![darija translator - live demo](https://img.youtube.com/vi/aiEuok_6yMY/maxresdefault.jpg)](https://youtu.be/aiEuok_6yMY)

watch the demo here : https://youtu.be/aiEuok_6yMY

this project is a rest web service that translate english text to moroccan darija.
bonus : it can also translate darija to english.
the translation is made by gemini (google llm).
the service is secured with basic authentication.
i made 4 clients : a chrome extension, a php client, a python app and a mobile app (react native).

## folders

- darija-translator-service : the maven project (the rest service)
- clients/chrome-extension : the chrome extension
- clients/php : the php client
- clients/python : the python app
- clients/react-native : the mobile app
- uml : the diagrams
- tests : tests for postman and curl

## the rest service

3 classes :
- RestApiApplication : all urls start with /api
- TranslatorResource : the resource with the method translate() (and translateToEnglish() for the bonus)
- GeminiService : send the text to gemini and get the translation

urls :
- GET http://localhost:8080/darija-translator-service/api/translator -> to test if the service work
- POST http://localhost:8080/darija-translator-service/api/translator/translate -> send english text, get darija
- POST http://localhost:8080/darija-translator-service/api/translator/to-english -> send darija text, get english (bonus)

the 2 translate methods need a user with the role "user" (basic auth).
without password -> 401

## how to run

1. get a free gemini key here : https://aistudio.google.com/apikey
2. put the key in C:\dev\wildfly-42.0.0.Final\standalone\configuration\gemini.properties
   (look at gemini.properties.example). the key is not in the project so its not on github
3. create a wildfly user with add-user.bat : application user, test / Test@1234, group user
4. open darija-translator-service in intellij and run it on wildfly
5. open http://localhost:8080/darija-translator-service/api/translator

## bonus : embedded container (wildfly bootable jar)

with the maven profile "bootable", maven makes one jar file with wildfly inside + my application.
no need to install or start wildfly, we only need java.

1. stop wildfly in intellij (the same port 8080)
2. build the jar (the first time it downloads wildfly, it takes some minutes) :
```
cd darija-translator-service
mvn package -Pbootable
```
(or in intellij : maven tab -> profiles -> check "bootable" -> lifecycle -> package)
3. run it (we give the path of the gemini key) :
```
java -Dgemini.config=C:\dev\wildfly-42.0.0.Final\standalone\configuration\gemini.properties -jar target\darija-translator-service-bootable.jar
```
4. same urls and same user (test / Test@1234) as before

## test with postman

- POST http://localhost:8080/darija-translator-service/api/translator/translate
- authorization : basic auth, test / Test@1234
- body : raw, text : Good morning
- result : صباح الخير

or with curl :

```
curl -v -u test:Test@1234 -X POST -H "Content-Type: text/plain; charset=UTF-8" -d "Good morning" http://localhost:8080/darija-translator-service/api/translator/translate
```

## clients

chrome extension :
- go to chrome://extensions, turn on developer mode, load unpacked, choose clients/chrome-extension
- select a text in a page, right click, "Traduire en Darija"
- the side panel open and show the translation
- there is also a button to speak (microphone) and a button to read aloud
- you can choose the direction : english -> darija or darija -> english (the php, python and mobile clients have it too)
- php and python have speak and read aloud too. on the mobile we use the microphone of the iphone keyboard

php :
```
cd clients/php
php -S localhost:8002
```
then open http://localhost:8002 (you need extension=curl in php.ini)

python :
```
cd clients/python
pip install requests gTTS playsound3 SpeechRecognition sounddevice numpy
python translator_app.py
```

mobile (react native with expo) :
```
cd clients/react-native
npm install
npx expo start
```
then scan the qr code with expo go on the phone.
the phone and the pc must be on the same wifi, and you need to put the ip of the pc in App.js.
wildfly must listen on 0.0.0.0 (in standalone.xml).

## uml

class diagram :

![class diagram](uml/diagramme-de-classes.png)

deployment diagram :

![deployment diagram](uml/diagramme-de-deploiement.png)

use case diagram :

![use case diagram](uml/diagramme-cas-utilisation.png)

sequence diagram (the translate method) :

![sequence diagram](uml/diagramme-de-sequence.png)
