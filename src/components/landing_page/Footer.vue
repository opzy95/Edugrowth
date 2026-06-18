<script setup>
import './Footer.css'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__main">
      <div class="site-footer__brand">
        <router-link to="/" aria-label="EduGrowth home">EduGrowth</router-link>
        <p>Empowering future leaders through personalized, high-quality online education.</p>
      </div>

      <nav class="site-footer__nav" aria-label="Company links">
        <h2>Company</h2>
        <a href="#">About Us</a>
        <a href="#">Contact</a>
        <a href="#">FAQ</a>
      </nav>

      <nav class="site-footer__nav" aria-label="Legal links">
        <h2>Legal</h2>
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
      </nav>

      <section class="site-footer__newsletter" aria-labelledby="newsletter-title">
        <h2 id="newsletter-title">Newsletter</h2>
        <p>Get learning tips and platform updates.</p>
        <form class="site-footer__form">
          <label class="site-footer__label" for="footer-email">Email</label>
          <input id="footer-email" type="email" placeholder="Email" />
          <button type="submit">Join</button>
        </form>
      </section>
    </div>

    <div class="site-footer__bottom">
      <p>© 2024 EduGrowth. Empowering future leaders.</p>
    </div>
  </footer>
</template>
