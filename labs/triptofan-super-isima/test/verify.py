"""Bağımsız doğrulama: aynı geometride Hamiltoniyeni numpy ile yeniden kurar,
Hermitsel kısmı eigh ile, tam etkin Hamiltoniyeni (H − iG/2) eig ile çözer ve JS sonuçlarıyla karşılaştırır."""
import json, os, tempfile, numpy as np
from scipy.constants import c, epsilon_0, hbar
D_SI = 3.33564e-30
d = json.load(open(os.path.join(tempfile.gettempdir(), 'sr_export.json'), encoding='utf-8'))
lam = 280e-9; w0 = 2*np.pi*c/lam; mu = 6.0*D_SI
gamma_s = w0**3*mu**2/(3*np.pi*epsilon_0*hbar*c**3)
gamma_cm = gamma_s/(2*np.pi*c*100)
print(f"γ: JS {d['gamma_s']:.6e} s⁻¹, Python {gamma_s:.6e} s⁻¹ (τ = {1e9/gamma_s:.3f} ns)")
# Yakın alan sağlaması: μ²/(4πε₀ r³) (1 nm) cm⁻¹ cinsinden
J = mu**2/(4*np.pi*epsilon_0*(1e-9)**3)/(hbar*2*np.pi*c*100)
print(f"μ²/(4πε₀ r³), r = 1 nm: {J:.2f} cm⁻¹")
k0 = 2*np.pi/280.0
CM_PS = 2*np.pi*c*100*1e-12
for cs in d['cases']:
    n = cs['n']; P = np.array(cs['pos']).reshape(n,3); U = np.array(cs['dip']).reshape(n,3)
    R = P[None,:,:]-P[:,None,:]; r = np.linalg.norm(R,axis=2); np.fill_diagonal(r,1.0)
    rh = R/r[:,:,None]
    dd = U@U.T; di = np.einsum('ik,ijk->ij',U,rh); dj = np.einsum('jk,ijk->ij',U,rh)
    A = dd-di*dj; B = dd-3*di*dj; x = k0*r
    Dl = 0.75*gamma_cm*(-A*np.cos(x)/x + B*(np.sin(x)/x**2 + np.cos(x)/x**3))
    Gm = 1.5*gamma_cm*(A*np.sin(x)/x + B*(np.cos(x)/x**2 - np.sin(x)/x**3))
    np.fill_diagonal(Dl,0.0); np.fill_diagonal(Gm,gamma_cm)
    H0 = Dl + np.diag(cs['eps'])
    E, V = np.linalg.eigh(H0)
    gam = np.einsum('ij,ik,kj->j',V,Gm,V)/gamma_cm
    # tam Hermitsel olmayan çözüm
    lam_full = np.linalg.eigvals(H0 - 0.5j*Gm)
    gam_full = -2*lam_full.imag/gamma_cm
    order = np.argsort(lam_full.real); Ef = lam_full.real[order]; gf = gam_full[order]
    kT = 0.6950348*298
    def qy(Ev,gv):
        w = np.exp(-(Ev-Ev.min())/kT); g = (w*gv).sum()/w.sum(); gnr = 1/0.124-1; return g/(g+gnr), g
    qy_p, gT_p = qy(E,gam); qy_f, gT_f = qy(Ef,gf)
    # dinamik: yerel uyarım, t = 0,35 ps
    psi0 = np.zeros(n); psi0[cs['site']] = 1
    Hfull = H0 - 0.5j*Gm
    from scipy.linalg import expm
    psi_t = expm(-1j*CM_PS*Hfull*0.35) @ psi0
    psi_js = np.array(cs['psi035'][0]) + 1j*np.array(cs['psi035'][1])
    print(f"\n{cs['size']}/{cs['orient']}/W={cs['W']}/{cs['tpl']} (N={n})")
    print(f"  enerji farkı (JS−numpy eigh): {np.max(np.abs(np.array(cs['E'])-E)):.2e} cm⁻¹")
    print(f"  Γ/γ farkı (aynı yaklaşım):    {np.max(np.abs(np.sort(cs['gam'])-np.sort(gam))):.2e}")
    print(f"  η: JS {cs['eta']:.3f} | tam çözüm {gf.max():.3f}  (birinci derece yaklaşım hatası {abs(cs['eta']-gf.max())/gf.max()*100:.2f} %)")
    print(f"  ısıl ⟨Γ⟩/γ: JS {cs['gammaT']:.4f} | tam {gT_f:.4f};  QY: JS {cs['qy']*100:.3f} % | tam {qy_f*100:.3f} %")
    print(f"  |ψ(0,35 ps)|² farkı (JS seküler vs tam expm): {np.max(np.abs(np.abs(psi_js)**2-np.abs(psi_t)**2)):.2e}")
