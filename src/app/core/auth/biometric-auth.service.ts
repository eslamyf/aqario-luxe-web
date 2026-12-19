import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class BiometricAuthService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/auth/biometric`;

  isSupported(): boolean {
    return typeof window !== 'undefined' && !!window.PublicKeyCredential && !!navigator.credentials;
  }

  private bufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  private base64UrlToBuffer(base64url: string): ArrayBuffer {
    const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 ? '='.repeat(4 - (base64.length % 4)) : '';
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /** Register Fingerprint / Face ID / Windows Hello for the currently logged-in user */
  async registerBiometric(deviceName = 'AQARIO Device'): Promise<any> {
    if (!this.isSupported()) {
      throw new Error('Biometric authentication (WebAuthn) is not supported on this browser.');
    }

    const optsRes = await firstValueFrom(
      this.http.post<any>(`${this.apiUrl}/register-options`, {}, { withCredentials: true })
    );
    const opts = optsRes?.data;

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: this.base64UrlToBuffer(opts.challenge),
        rp: opts.rp,
        user: {
          id: this.base64UrlToBuffer(opts.user.id),
          name: opts.user.name,
          displayName: opts.user.displayName,
        },
        pubKeyCredParams: opts.pubKeyCredParams,
        authenticatorSelection: {
          ...opts.authenticatorSelection,
          authenticatorAttachment: 'platform',
          residentKey: 'preferred',
          userVerification: 'required',
        },
        // @ts-ignore — WebAuthn Level 3 hint forces built-in device sensor (no QR code)
        hints: ['client-device'],
        timeout: opts.timeout || 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      throw new Error('Biometric registration cancelled.');
    }

    const response = credential.response as AuthenticatorAttestationResponse;
    return firstValueFrom(
      this.http.post<any>(
        `${this.apiUrl}/register-verify`,
        {
          id: credential.id,
          clientDataJSON: this.bufferToBase64Url(response.clientDataJSON),
          deviceName,
        },
        { withCredentials: true }
      )
    );
  }

  /** Verify Biometric Step 3 directly using options returned after Admin OTP verification */
  async verifyBiometricStep(email: string, opts: any): Promise<any> {
    if (!this.isSupported()) {
      throw new Error('Biometric authentication (WebAuthn) is not supported on this browser.');
    }

    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge: this.base64UrlToBuffer(opts.challenge),
        timeout: opts.timeout || 60000,
        userVerification: 'required',
        // @ts-ignore — WebAuthn Level 3 hint forces built-in device sensor (no QR code)
        hints: ['client-device'],
        allowCredentials: (opts.allowCredentials || []).map((c: any) => ({
          type: 'public-key',
          id: this.base64UrlToBuffer(c.id),
          transports: ['internal'],
        })),
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      throw new Error('Biometric verification cancelled.');
    }

    const response = assertion.response as AuthenticatorAssertionResponse;
    const verifyRes = await firstValueFrom(
      this.http.post<any>(
        `${this.apiUrl}/login-verify`,
        {
          email,
          id: assertion.id,
          clientDataJSON: this.bufferToBase64Url(response.clientDataJSON),
        },
        { withCredentials: true }
      )
    );

    if (verifyRes?.status === 'success' && verifyRes?.token && verifyRes?.data?.user) {
      localStorage.setItem('aqario_token', verifyRes.token);
      localStorage.setItem('aqario_user', JSON.stringify(verifyRes.data.user));
      this.authService.setCurrentUser(verifyRes.data.user);
    }

    return verifyRes;
  }

  /** Sign in using Fingerprint / Face ID / Windows Hello */
  async loginWithBiometric(email: string): Promise<any> {
    if (!this.isSupported()) {
      throw new Error('Biometric authentication (WebAuthn) is not supported on this browser.');
    }

    const optsRes = await firstValueFrom(
      this.http.post<any>(`${this.apiUrl}/login-options`, { email }, { withCredentials: true })
    );
    const opts = optsRes?.data;

    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge: this.base64UrlToBuffer(opts.challenge),
        timeout: opts.timeout || 60000,
        userVerification: 'required',
        // @ts-ignore — WebAuthn Level 3 hint forces built-in device sensor (no QR code)
        hints: ['client-device'],
        allowCredentials: (opts.allowCredentials || []).map((c: any) => ({
          type: 'public-key',
          id: this.base64UrlToBuffer(c.id),
          transports: ['internal'],
        })),
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      throw new Error('Biometric sign-in cancelled.');
    }

    const response = assertion.response as AuthenticatorAssertionResponse;
    const verifyRes = await firstValueFrom(
      this.http.post<any>(
        `${this.apiUrl}/login-verify`,
        {
          email,
          id: assertion.id,
          clientDataJSON: this.bufferToBase64Url(response.clientDataJSON),
        },
        { withCredentials: true }
      )
    );

    if (verifyRes?.status === 'success' && verifyRes?.token && verifyRes?.data?.user) {
      localStorage.setItem('aqario_token', verifyRes.token);
      localStorage.setItem('aqario_user', JSON.stringify(verifyRes.data.user));
      this.authService.setCurrentUser(verifyRes.data.user);
    }

    return verifyRes;
  }
}
