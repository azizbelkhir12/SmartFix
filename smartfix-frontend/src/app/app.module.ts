import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';

import { authInterceptor } from './interceptors/auth.interceptor';

import {
  LucideAngularModule,
  Zap,
  ArrowRight,
  ArrowUpRight,
  Check,
  Ticket,
  Users,
  Clock3,
  History,
  Send,
  UserRoundCheck,
  CircleCheck,
  Menu,
  X,
  ShieldCheck,
  Layers,
  Network,
  Command,
  Hexagon,
  Sparkles,
  LockKeyhole,
  Ellipsis,
  LayoutDashboard,
  ChartNoAxesColumn,
  Search,
  Bell,
  ChevronDown,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
} from 'lucide-angular';
import { AuthPageComponent } from './components/auth-page/auth-page.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    HomeComponent,
    AuthPageComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    LucideAngularModule.pick({
      Zap,
      ArrowRight,
      ArrowUpRight,
      Check,
      Ticket,
      Users,
      Clock3,
      History,
      Send,
      UserRoundCheck,
      CircleCheck,
      Menu,
      X,
      ShieldCheck,
      Layers,
      Network,
      Command,
      Hexagon,
      Sparkles,
      LockKeyhole,
      Ellipsis,
      LayoutDashboard,
      ChartNoAxesColumn,
      Search,
      Bell,
      ChevronDown,
      ArrowLeft,
      Eye,
      EyeOff,
      Mail,
    }),
  ],
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
