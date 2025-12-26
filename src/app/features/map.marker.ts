import { Injectable, inject } from '@angular/core';
import { Firestore, doc, docData, setDoc, updateDoc } from '@angular/fire/firestore';
import { Observable, firstValueFrom } from 'rxjs';

export interface Marker {
  lat: number;
  lng: number;
}

@Injectable({ providedIn: 'root' })
export class MarkerService {
    private firestore = inject(Firestore);
  private docRef = doc(this.firestore, 'markers/markerId');

  getLocations(): Observable<Record<string, Marker>> {
    return docData(this.docRef) as Observable<Record<string, Marker>>;
  }

  async initDoc() {
    await setDoc(this.docRef, {}, { merge: true });
  }

  async addLocation(lat: number, lng: number) {
    const data = await firstValueFrom(this.getLocations());

    const numbers = Object.keys(data ?? {})
      .map(k => parseInt(k.replace('location ', ''), 10))
      .filter(n => !isNaN(n));

    const next = numbers.length ? Math.max(...numbers) + 1 : 1;
    const fieldName = `location ${next}`;

    return updateDoc(this.docRef, {
      [fieldName]: { lat, lng }
    });
  }
}
