import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import firebase from 'firebase/compat/app';
import { Observable, of, switchMap, map } from 'rxjs';
import { UserProfile } from '../../shared/models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  user$: Observable<firebase.User | null>;
  userProfile$: Observable<UserProfile | null>;

  constructor(
    private afAuth: AngularFireAuth,
    private firestore: AngularFirestore
  ) {
    this.user$ = this.afAuth.authState;
    this.userProfile$ = this.user$.pipe(
      switchMap(user => {
        if (user) {
          return this.firestore.doc<UserProfile>(`users/${user.uid}`).valueChanges().pipe(
            map(profile => profile || null)
          );
        }
        return of(null);
      })
    );
  }

  async loginWithGoogle(): Promise<firebase.auth.UserCredential> {
    const provider = new firebase.auth.GoogleAuthProvider();
    const credential = await this.afAuth.signInWithPopup(provider);
    if (credential.user) {
      await this.updateUserProfile(credential.user);
    }
    return credential;
  }

  async loginWithEmail(email: string, password: string): Promise<firebase.auth.UserCredential> {
    return this.afAuth.signInWithEmailAndPassword(email, password);
  }

  async registerWithEmail(email: string, password: string, displayName: string): Promise<firebase.auth.UserCredential> {
    const credential = await this.afAuth.createUserWithEmailAndPassword(email, password);
    if (credential.user) {
      await credential.user.updateProfile({ displayName });
      await this.updateUserProfile(credential.user);
    }
    return credential;
  }

  async logout(): Promise<void> {
    return this.afAuth.signOut();
  }

  async resetPassword(email: string): Promise<void> {
    return this.afAuth.sendPasswordResetEmail(email);
  }

  private async updateUserProfile(user: firebase.User): Promise<void> {
    const userRef = this.firestore.doc(`users/${user.uid}`);
    const data: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'Gamer',
      photoURL: user.photoURL || '',
      createdAt: new Date()
    };
    return userRef.set(data, { merge: true });
  }

  isLoggedIn(): Observable<boolean> {
    return this.user$.pipe(map(user => !!user));
  }
}
