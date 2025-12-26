// import "AfterViewInit" เพื่อรอให้ render map เสร็จก่อนที่จะแสดงผลบนหน้าเว็บไซต์
import { AfterViewInit, Component, NgZone, signal, inject } from "@angular/core";
import { DecimalPipe, CommonModule } from "@angular/common";
import { MarkerService } from './../features/map.marker';
// import library leaflet 
import * as L from 'leaflet';

// แก้ปัญหา marker มีกรอบเทารอบๆ
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  iconUrl: '/leaflet/marker-icon.png',
  shadowUrl: '/leaflet/marker-shadow.png',
});

@Component({
    selector: 'app-firebase',
    standalone: true,
    templateUrl: './map.component.html',
    styleUrl: './map.component.css',
    imports: [DecimalPipe, CommonModule],
})
export class MapComponent implements AfterViewInit {

  // ประกาศตัวแปร library leaflet เพื่อนำไปใช้ในการแสดงแผนที่
  private map!: L.Map;
  private marker!: L.Marker;

  lat = signal(0);
  lng = signal(0);

  isDragging = signal(false);

  constructor(
    private zone: NgZone,
    private markerService: MarkerService
  ) {}

  ngAfterViewInit(): void {
    this.initMap();
    this.loadMarkers();
    this.getMapEvents();
  }

  private initMap(): void {
    // set พิกัดของแผนที่และแสดงผลเมื่อโหลดเสร็จ พร้อมกับระยะซูมของแผนที่
    this.map = L.map('map', {zoomControl: false}).setView([13.74400777906471, 100.56312114231248], 13);

    // ย้ายปุ่มซูมเข้า-ซูมออกไปอยู่ฝั่งขวาบน
    L.control.zoom({
      position: 'topright'
    }).addTo(this.map);

    // เพิ่ม tile layer เพื่อโหลดแผนที่จาก OpenStreetMap และแสดงแผนที่ในตัวแปร 'map' ที่ตั้งค่าไว้
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);

    // แสดงพิกัดเมื่อเปิดเว็บไซต์
    const center = this.map.getCenter();
    this.lat.set(center.lat);
    this.lng.set(center.lng);

    // marker จริง (เริ่มต้นแสดง)
    this.marker = L.marker(center).addTo(this.map);

  }

  private getMapEvents(): void {
    
    //เมื่อกดเมาส์ค้างและเลื่อนแผนที่ marker จะหายไปและรูป pin จะมาแทน
    this.map.on('movestart', () => {
      this.zone.run(() => {
        this.isDragging.set(true);
      });
    });

    //เมื่อปล่อยเมาส์ marker จะแสดงกลับมาและรูป pin จะหายไปพร้อมกับให้ค่าพิกัด
    this.map.on('moveend', () => {  
      const center = this.map.getCenter();

      this.zone.run(() => {
        this.lat.set(center.lat);
        this.lng.set(center.lng);
        this.isDragging.set(false);
      });

      this.marker.setLatLng(center);
    });

    // const marker = L.marker(this.map.getCenter()).addTo(this.map);

    // this.map.on('move', () => {
    //   const center = this.map.getCenter();

    //   marker.setLatLng(center);

    //   this.zone.run(() => {
    //     this.lat.set(center.lat);
    //     this.lng.set(center.lng);
    //   });
    // });
  }

  private loadMarkers(): void {
      this.markerService.getLocations().subscribe(data => {
      if (!data) return;

      // สร้าง marker ใหม่ พร้อม popup
      Object.entries(data).forEach(([key, loc]) => {
        L.marker([loc.lat, loc.lng])
          .addTo(this.map)
          .bindPopup(`<b>${key}</b>`);
      });
    });
  }


  SubmitCoordinate() {
    this.markerService.addLocation(this.lat(), this.lng());

    alert(`Saved in Firestore!`)
  }
}