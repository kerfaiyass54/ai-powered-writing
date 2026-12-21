package com.aiwriting.users;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import static com.aiwriting.users.UserDtos.*;
@RestController @RequestMapping("/api/users")
public class UserController {
 private final UserService users; public UserController(UserService users){this.users=users;}
 @GetMapping @Cacheable("users") public List<UserResponse> list(){return users.list().stream().map(UserResponse::from).toList();}
 @GetMapping("/{id}") @Cacheable(value="users", key="'id:' + #id") public UserResponse get(@PathVariable Long id,Authentication auth){requireOwnerOrAdmin(id,auth);return UserResponse.from(users.get(id));}
 @PutMapping("/{id}") @CacheEvict(value="users", allEntries=true) public UserResponse update(@PathVariable Long id,@Valid @RequestBody UpdateUserRequest req,Authentication auth){requireOwnerOrAdmin(id,auth);return UserResponse.from(users.update(id,req.name(),req.email()));}
 @PutMapping("/{id}/password") @ResponseStatus(HttpStatus.NO_CONTENT) @CacheEvict(value="users", allEntries=true) public void changePassword(@PathVariable Long id,@Valid @RequestBody ChangePasswordRequest req,Authentication auth){requireOwnerOrAdmin(id,auth);users.changePassword(id,req.currentPassword(),req.newPassword());}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @CacheEvict(value="users", allEntries=true) public void delete(@PathVariable Long id,Authentication auth){requireOwnerOrAdmin(id,auth);users.delete(id);}
 private void requireOwnerOrAdmin(Long id,Authentication auth){boolean admin=auth.getAuthorities().stream().anyMatch(a->a.getAuthority().equals("ROLE_ADMIN"));if(!admin&&!auth.getName().equals(id.toString()))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN,"Not allowed to access this user");}
}
