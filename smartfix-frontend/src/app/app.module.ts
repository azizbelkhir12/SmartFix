import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
  CircleDot,
  CalendarDays,
  UserRound,
  Headphones,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  SearchX,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Lightbulb,
  AlertCircle,
  FileText,
  Wrench,
  CircleHelp,
} from 'lucide-angular';
import { AuthPageComponent } from './components/auth-page/auth-page.component';
import { DashboardComponent } from './pages/user/dashboard/dashboard.component';
import { EmployeeWorkspaceComponent } from './layouts/employee-workspace/employee-workspace.component';
import { MyTicketsComponent } from './pages/user/my-tickets/my-tickets.component';
import { NewTicketComponent } from './pages/user/new-ticket/new-ticket.component';
import { TicketDetailsComponent } from './pages/user/ticket-details/ticket-details.component';
import { TicketHistoryComponent } from './pages/user/ticket-history/ticket-history.component';
import { ProfileComponent } from './pages/user/profile/profile.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    HomeComponent,
    AuthPageComponent,
    DashboardComponent,
    EmployeeWorkspaceComponent,
    MyTicketsComponent,
    NewTicketComponent,
    TicketDetailsComponent,
    TicketHistoryComponent,
    ProfileComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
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
      CircleDot,
      CalendarDays,
      Plus,
      UserRound,
      Headphones,
      LogOut,
      PanelLeftClose,
      PanelLeftOpen,
      ChevronRight,
      SearchX,
      SlidersHorizontal,
      ChevronLeft,
      Circle,
      Lightbulb,
      AlertCircle,
      FileText,
      Wrench,
      CircleHelp,
    }),
  ],
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
  bootstrap: [AppComponent],
})
export class AppModule {}
