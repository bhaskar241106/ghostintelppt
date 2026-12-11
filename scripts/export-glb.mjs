import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// Minimal Node polyfills for Three.js GLTFExporter binary export
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend({ target: this });
          if (this.onload) this.onload({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString("base64");
        this.result = `data:${blob.type || "application/octet-stream"};base64,${b64}`;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
  };
}

const outDir = path.resolve(process.cwd(), "public/models");
fs.mkdirSync(outDir, { recursive: true });

function exportSceneToGlb(scene, filename) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (result) => {
        const outPath = path.join(outDir, filename);
        if (result instanceof ArrayBuffer) {
          fs.writeFileSync(outPath, Buffer.from(result));
          console.log(`Exported ${filename} (${result.byteLength} bytes)`);
          resolve(outPath);
        } else {
          reject(new Error(`Expected binary ArrayBuffer for ${filename}`));
        }
      },
      (err) => reject(err),
      { binary: true }
    );
  });
}

function buildEsp32Model() {
  const scene = new THREE.Scene();
  scene.name = "ESP32_DevKit_V1_Representative_Schematic";

  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.65 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 5.2), pcbMat);
  pcb.name = "PCB_Substrate";
  scene.add(pcb);

  const shieldMat = new THREE.MeshStandardMaterial({ color: 0xaab2bd, roughness: 0.3, metalness: 0.8 });
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 1.55), shieldMat);
  shield.position.set(0, 0.24, -1.12);
  shield.name = "RF_Module_Shield";
  scene.add(shield);

  const usbMat = new THREE.MeshStandardMaterial({ color: 0xb0b7c0, roughness: 0.25, metalness: 0.85 });
  const usb = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 0.68), usbMat);
  usb.position.set(0, 0.18, 2.32);
  usb.name = "Micro_USB_Port";
  scene.add(usb);

  const uart = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.12, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.4 })
  );
  uart.position.set(0, 0.12, 1.1);
  uart.name = "USB_UART_Bridge";
  scene.add(uart);

  const pinMat = new THREE.MeshStandardMaterial({ color: 0xc9a24d, metalness: 0.85, roughness: 0.25 });
  [-1.2, 1.2].forEach((railX, rIdx) => {
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 4.1),
      new THREE.MeshStandardMaterial({ color: 0x181a1e })
    );
    header.position.set(railX, 0.14, 0.15);
    header.name = `Pin_Header_Rail_${rIdx + 1}`;
    scene.add(header);
    for (let i = 0; i < 15; i++) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.5, 8), pinMat);
      pin.position.set(railX, -0.18, -1.75 + i * 0.27);
      scene.add(pin);
    }
  });

  return scene;
}

function buildArchitectureModel() {
  const scene = new THREE.Scene();
  scene.name = "GHOST_INTEL_Architecture_Flow";
  const colors = [0xf05e29, 0xd99621, 0x3e8262, 0xf05e29, 0x3e8262, 0x8a8d91];
  const names = [
    "Field_ESP32_GhostESP",
    "Companion_CSV_Export",
    "NextJS_Application",
    "SixStage_Ingestion",
    "Postgres_Supabase",
    "Workstation_UI",
  ];
  names.forEach((name, idx) => {
    const x = -5.75 + idx * 2.3;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 1.1, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x131517, roughness: 0.55 })
    );
    base.position.set(x, 0.55, 0);
    base.name = name;
    scene.add(base);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.1, 2.52),
      new THREE.MeshStandardMaterial({ color: colors[idx], roughness: 0.35 })
    );
    cap.position.set(x, 1.16, 0);
    scene.add(cap);
  });
  return scene;
}

function buildPipelineModel() {
  const scene = new THREE.Scene();
  scene.name = "GHOST_INTEL_Six_Stage_Ingestion_Pipeline";
  const stages = [
    "STG01_File_SHA256",
    "STG02_RFC4180_Parse",
    "STG03_Normalize",
    "STG04_Obs_Fingerprint",
    "STG05_Auth_Classify",
    "STG06_BSSID_Persist",
  ];
  stages.forEach((name, idx) => {
    const x = -5.75 + idx * 2.3;
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.3, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x131517, roughness: 0.5 })
    );
    block.position.set(x, 0.65, 0);
    block.name = name;
    scene.add(block);
    const capColor = idx === 0 || idx === 3 ? 0xd99621 : idx === 4 ? 0x3e8262 : 0x5f6368;
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.1, 1.88),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.3 })
    );
    cap.position.set(x, 1.35, 0);
    scene.add(cap);
  });
  return scene;
}

function buildDatabaseModel() {
  const scene = new THREE.Scene();
  scene.name = "GHOST_INTEL_PostgreSQL_Supabase_Schema";
  const tables = [
    ["profiles", -4.5, -2.5, 0x3e8262],
    ["workspaces", -1.5, -2.5, 0x3e8262],
    ["workspace_members", 1.5, -2.5, 0x3e8262],
    ["surveys", -4.5, 0.3, 0x8a8d91],
    ["scan_batches", -1.5, 0.3, 0x8a8d91],
    ["import_files", 1.5, 0.3, 0x8a8d91],
    ["processing_events", 4.5, 0.3, 0x8a8d91],
    ["access_points", -3.0, 3.0, 0x3e8262],
    ["observations", 0.5, 3.0, 0x3e8262],
    ["lab_tests", 4.5, 3.0, 0xd99621],
  ];
  tables.forEach(([name, x, z, color]) => {
    const h = name === "observations" ? 1.35 : name === "access_points" ? 1.15 : 0.85;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, h, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.5 })
    );
    body.position.set(x, h / 2, z);
    body.name = name;
    scene.add(body);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.08, 1.32),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
    );
    cap.position.set(x, h + 0.05, z);
    scene.add(cap);
  });
  return scene;
}

function buildSpatialFieldModel() {
  const scene = new THREE.Scene();
  scene.name = "GHOST_INTEL_Demo_RF_Spatial_Field";
  const demoNodes = [
    { bssid: "AA_11_22_33_44_01", x: -0.6, z: 0.1, h: 3.7, c: 0x3e8262 },
    { bssid: "AA_11_22_33_44_02", x: 1.9, z: -1.8, h: 2.9, c: 0xe03a34 },
    { bssid: "AA_11_22_33_44_03", x: -4.9, z: 3.6, h: 2.5, c: 0xd99621 },
    { bssid: "AA_11_22_33_44_04", x: 3.7, z: 2.2, h: 3.2, c: 0x3e8262 },
    { bssid: "AA_11_22_33_44_05", x: -7.9, z: -5.1, h: 2.2, c: 0xe03a34 },
    { bssid: "AA_11_22_33_44_06", x: 0.7, z: 5.5, h: 1.9, c: 0x3e8262 },
    { bssid: "AA_11_22_33_44_07", x: -3.6, z: -3.1, h: 1.6, c: 0x3e8262 },
    { bssid: "AA_11_22_33_44_08", x: 6.3, z: -7.7, h: 2.7, c: 0x3e8262 },
  ];
  demoNodes.forEach((n) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, n.h, 6),
      new THREE.MeshStandardMaterial({ color: n.c, roughness: 0.45 })
    );
    col.position.set(n.x, n.h / 2, n.z);
    col.name = n.bssid;
    scene.add(col);
  });
  return scene;
}

async function main() {
  await exportSceneToGlb(buildEsp32Model(), "esp32-devkit-v1-schematic.glb");
  await exportSceneToGlb(buildArchitectureModel(), "architecture-flow.glb");
  await exportSceneToGlb(buildPipelineModel(), "ingestion-pipeline.glb");
  await exportSceneToGlb(buildDatabaseModel(), "database-schema.glb");
  await exportSceneToGlb(buildSpatialFieldModel(), "rf-spatial-field.glb");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
