import { auth, db, storage } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getDownloadURL, ref, uploadBytesResumable } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const editToggle = document.querySelector("#edit-profile-toggle");
const editForm = document.querySelector("#edit-profile-form");
const displayNameInput = document.querySelector("#edit-profile-display-name");
const pictureInput = document.querySelector("#edit-profile-picture");
const cancelButton = document.querySelector("#edit-profile-cancel");
const message = document.querySelector("#edit-profile-message");
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 5 * 1024 * 1024;
let currentUser = null;

function showMessage(text = "", isError = false) {
    if (!message) return;
    message.textContent = text;
    message.style.color = isError ? "#8b0000" : "#155724";
}

onAuthStateChanged(auth, user => {
    currentUser = user;
    if (editToggle) editToggle.hidden = !user;
    if (!user && editForm) editForm.hidden = true;
});

editToggle?.addEventListener("click", async () => {
    if (!currentUser || !editForm || !displayNameInput) {
        showMessage("Please wait for your account to finish loading.", true);
        return;
    }

    try {
        const profileSnapshot = await getDoc(doc(db, "users", currentUser.uid));
        const profile = profileSnapshot.exists() ? profileSnapshot.data() : {};
        const legacyName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim();
        displayNameInput.value = profile.displayName || legacyName || currentUser.displayName || "";
        showMessage();
        editForm.hidden = false;
        editToggle.hidden = true;
    } catch (error) {
        console.error("Unable to load the profile for editing.", error);
        showMessage(`Unable to load your profile (${error.code || "unknown"}).`, true);
    }
});

cancelButton?.addEventListener("click", () => {
    if (editForm) editForm.hidden = true;
    if (editToggle) editToggle.hidden = false;
    if (pictureInput) pictureInput.value = "";
    showMessage();
});

editForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!currentUser || !displayNameInput || !pictureInput) {
        showMessage("You must be signed in to edit your profile.", true);
        return;
    }

    const displayName = displayNameInput.value.trim();
    const picture = pictureInput.files?.[0];
    if (!displayName) {
        showMessage("Enter a display name.", true);
        return;
    }
    if (displayName.length > 60) {
        showMessage("Display names must be 60 characters or fewer.", true);
        return;
    }
    if (picture && !allowedImageTypes.includes(picture.type)) {
        showMessage("Choose a PNG, JPEG, or WebP image.", true);
        return;
    }
    if (picture && picture.size > maxImageSize) {
        showMessage("The profile picture must be 5 MB or smaller.", true);
        return;
    }

    const submitButton = editForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    showMessage("Saving your display name...");

    let displayNameSaved = false;
    try {
        const profileRef = doc(db, "users", currentUser.uid);
        await setDoc(profileRef, { displayName }, { merge: true });
        displayNameSaved = true;

        const nameElement = document.querySelector("#profile-username");
        if (nameElement) nameElement.textContent = displayName;
        if (picture) {
            const pictureRef = ref(storage, `users/${currentUser.uid}/profile-picture`);
            const uploadTask = uploadBytesResumable(pictureRef, picture, { contentType: picture.type });
            await new Promise((resolve, reject) => {
                uploadTask.on("state_changed", snapshot => {
                    const progress = Math.round(snapshot.bytesTransferred / snapshot.totalBytes * 100);
                    showMessage(`Uploading profile picture: ${progress}%`);
                }, reject, resolve);
            });

            showMessage("Saving profile picture...");
            const pictureUrl = await getDownloadURL(pictureRef);
            await setDoc(profileRef, { profilePictureUrl: pictureUrl }, { merge: true });
            const pictureElement = document.querySelector("#users-profile-picture");
            if (pictureElement) pictureElement.src = pictureUrl;
        }
        showMessage("Profile saved.");
    } catch (error) {
        console.error("Unable to save the profile.", error);
        const action = displayNameSaved
            ? "Display name saved, but the profile picture could not be saved"
            : "Unable to save your profile";
        showMessage(`${action} (${error.code || "unknown"}): ${error.message}`, true);
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});