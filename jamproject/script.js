import {initializeApp} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js"

import {getDatabase, ref, get, set, onValue} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js"

const firebaseConfig = {
  apiKey: "AIzaSyAkpJQXHucsCex8w0n2cnLYnLi6-7yjZh8",
  authDomain: "jam-app-4e2e0.firebaseapp.com",
  databaseURL: "https://jam-app-4e2e0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "jam-app-4e2e0",
  storageBucket: "jam-app-4e2e0.firebasestorage.app",
  messagingSenderId: "195819053002",
  appId: "1:195819053002:web:ff63d078c4bbc0498bf933"
};

const app = initializeApp(firebaseConfig)
const db = getDatabase(app)

// creating a uniwue session id
const generateSeshId = () => {
    const randint = Math.random()
    const seshid = (Math.floor(randint * 900000)) + 100000
    return seshid.toString()
}

// creating a new jamming session
const createSesh = async() => {
    const sesh_id = generateSeshId()
    const sesh = {
        id: sesh_id,
        createdAt: Date.now(),
        currSong: null,
        queue: [],

    }
    //localStorage.setItem("session_" + sesh_id, JSON.stringify(sesh))
    await set(ref(db,"sessions/"+sesh_id), sesh)
    return sesh_id
}

//reads an existing session
const getSesh = async(session_id) => {

    // return JSON.parse(data)
    const snapshot = await get(ref(db,"sessions/"+session_id))
    if (snapshot.exists()){
        return snapshot.val()
    }
    else{
        return null
    }
}

//save session to storage
const saveSesh = async(sesh) => {
    localStorage.setItem("session_" + sesh.id, JSON.stringify(sesh))
    await set(ref(db,"sessions/"+sesh.id),sesh)
}

//landing page
const startBtn = document.getElementById("startjam")
if (startBtn) {
    startBtn.addEventListener("click", async() => {
        const id = await createSesh()
        window.location.href = "session.html?id=" + id
    })
}

const codeEl = document.getElementById("sessioncode")
if (codeEl){

    //extracting id from url
    const id = new URLSearchParams(window.location.search).get("id")

    //searches for session associated with the extracted session id in db
    const session = await getSesh(id)

    if (session == null) {
        alert("No such session exists")
        window.location.href = "index.html"
    }
    //if session exists session w that session-id is displayed 
    else {
        codeEl.textContent = id
    }

}

//join session
const joinForm = document.getElementById("joinform")
if (joinForm) {
    joinForm.addEventListener("submit", (event) => {
        event.preventDefault()
        const codeInput = document.getElementById("joiningcode")
        const code = codeInput.value.trim()
        window.location.href = "session.html?id=" + code

    })
}

//searching songs
const searchSong = document.getElementById("searchform")
const clientId = "6ea8dab8"
if (searchSong) {
    searchSong.addEventListener("submit", async (evnt) => {
        evnt.preventDefault()
        //extracting input from the search input box and removing extra leading spaces
        const searchInput = document.getElementById("site-search")
        const query = searchInput.value.trim()
        if (query === "") {
            return;
        }
        //making the results box visible
        const resultsBox = document.getElementById("search-results")
        resultsBox.style.display = "block"

        const songList = document.getElementById("song-list")
        const url = "https://api.jamendo.com/v3.0/tracks/?client_id=" + clientId + "&format=json&limit=10&search=" + encodeURIComponent(query)
        const response = await fetch(url)
        const data = await response.json()
        songList.innerHTML = ""
        data.results.forEach(song => {
            const row = document.createElement("div")
            row.textContent = song.name + "-" + song.artist_name
            row.addEventListener("click", async() => {
                const player = document.getElementById("player")
                player.src = song.audio
                player.play()
                const sessionId = new URLSearchParams(window.location.search).get("id")
                const currSession = await getSesh(sessionId)
                currSession.currSong = song
                console.log(currSession)
                saveSesh(currSession)
            })

            songList.appendChild(row)
        });
    })
}
//Listen for changes
if (codeEl){
    const seshId = new URLSearchParams(window.location.search).get("id")
   

    onValue(ref(db,"sessions/"+seshId),async(snapshot)=>{
        const sessionid = snapshot.val()
        if (sessionid.currSong){
            const player = document.getElementById("player")
            player.src = snapshot.val().currSong.audio
            player.play()
        }
    })
    
}