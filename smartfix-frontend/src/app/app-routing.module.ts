import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';

import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { DashboardComponent } from './pages/user/dashboard/dashboard.component';
import { EmployeeWorkspaceComponent } from './layouts/employee-workspace/employee-workspace.component';
import { MyTicketsComponent } from './pages/user/my-tickets/my-tickets.component';
import { NewTicketComponent } from './pages/user/new-ticket/new-ticket.component';
import { TicketDetailsComponent } from './pages/user/ticket-details/ticket-details.component';
import { TicketHistoryComponent } from './pages/user/ticket-history/ticket-history.component';
import { ProfileComponent } from './pages/user/profile/profile.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    pathMatch: 'full',
  },

  {
    path: 'login',
    component: LoginComponent,
  },

  {
    path: 'register',
    component: RegisterComponent,
  },

  {
    path: 'user',
    component: EmployeeWorkspaceComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'tickets',
        component: MyTicketsComponent,
      },
      {
        path: 'tickets/new',
        component: NewTicketComponent,
      },
      {
        path: 'tickets/:id',
        component: TicketDetailsComponent,
      },
      {
        path: 'history',
        component: TicketHistoryComponent,
      },
      {
        path: 'profile',
        component: ProfileComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
